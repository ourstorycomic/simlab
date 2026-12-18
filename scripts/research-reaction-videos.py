"""Collect public video metadata for manual review. Never downloads YouTube video files."""
import ast, html, json, pathlib, re, sys, time, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding='utf-8')
ROOT=pathlib.Path(__file__).resolve().parent.parent
OUT=ROOT/'scratch/reaction-video-research'
OUT.mkdir(parents=True,exist_ok=True)
coverage=json.loads((ROOT/'src/data/reaction-media-coverage.json').read_text(encoding='utf-8'))
trans=str.maketrans('₀₁₂₃₄₅₆₇₈₉','0123456789')
indicators={'quytim':'litmus','metyl_da':'methyl orange','phenolphthalein':'phenolphthalein'}
def initial_data(text):
    for match in re.finditer(r'(?:var )?ytInitialData\s*=\s*',text):
        rest=text[match.end():].lstrip()
        try:
            if rest.startswith("'"):
                literal=re.match(r"'(?:\\.|[^'\\])*'",rest)
                if not literal: continue
                raw=ast.literal_eval(literal[0])
                try:raw=raw.encode('latin1').decode('utf-8')
                except (UnicodeEncodeError,UnicodeDecodeError):pass
                return json.loads(raw)
            return json.JSONDecoder().raw_decode(rest)[0]
        except (json.JSONDecodeError,ValueError,SyntaxError):continue
    raise RuntimeError('No public search metadata; stop rather than bypass a browser challenge')
def walk(value):
    if isinstance(value,dict):
        yield value
        for child in value.values():yield from walk(child)
    elif isinstance(value,list):
        for child in value:yield from walk(child)
def text(value):
    return value.get('simpleText') or ''.join(item.get('text','') for item in value.get('runs',[])) if isinstance(value,dict) else ''
def search(query):
    url='https://www.youtube.com/results?'+urllib.parse.urlencode({'search_query':query})
    request=urllib.request.Request(url,headers={'User-Agent':'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36','Accept-Language':'vi,en;q=0.8'})
    with urllib.request.urlopen(request,timeout=25) as response:
        if urllib.parse.urlparse(response.url).hostname not in ['www.youtube.com','m.youtube.com']:raise RuntimeError('Search redirected outside the public video site')
        data=initial_data(response.read().decode('utf-8'))
    rows={}
    for item in walk(data):
        if item.get('videoId') and item.get('title'):
            title=text(item['title'])
            if title:rows[item['videoId']]={'id':item['videoId'],'title':title,'author':text(item.get('ownerText') or item.get('longBylineText') or {}),'duration':text(item.get('lengthText',{})),'published':text(item.get('publishedTimeText',{})),'description':text(item.get('descriptionSnippet',{})),'url':'https://www.youtube.com/watch?v='+item['videoId']}
    return list(rows.values())
def main():
    jobs=[]
    for pair in coverage['pairs']:
        if pair['mediaStatus']!='missing':continue
        parts=pair['chemicals'].translate(trans).split(' + ')
        parts=[indicators.get(cid,formula) for cid,formula in zip(pair['id'].split('+'),parts)] if '-' in parts else parts
        # Reactant IDs are sorted, whereas display formula order can differ.
        if 'quytim' in pair['id']:parts=[pair['chemicals'].translate(trans).split(' + ')[0 if pair['chemicals'].split(' + ')[0]!='-' else 1], 'litmus']
        if 'metyl_da' in pair['id']:parts=[next(formula for formula in pair['chemicals'].translate(trans).split(' + ') if formula!='C14H14N3NaO3S'),'methyl orange']
        if 'phenolphthalein' in pair['id']:parts=[next(formula for formula in pair['chemicals'].translate(trans).split(' + ') if formula!='C20H14O4'),'phenolphthalein']
        jobs.append({'id':pair['id'],'chemicals':pair['chemicals'],'query':' + '.join(parts)+' thí nghiệm'})
    for entry in coverage['heating']:
        if not entry['videoUrl']:jobs.append({'id':'heat-'+entry['id'],'chemicals':entry['chemical'],'query':entry['chemical'].translate(trans)+' nhiệt phân thí nghiệm'})
    limit=int(sys.argv[1]) if len(sys.argv)>1 else len(jobs)
    start=int(sys.argv[2]) if len(sys.argv)>2 else 0
    errors=[]
    for index,job in enumerate(jobs[start:limit],start):
        path=OUT/(job['id'].replace('+','--')+'.json')
        if path.exists():continue
        try:
            rows=search(job['query'])
            path.write_text(json.dumps({**job,'checkedAt':time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime()),'candidates':rows},ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
            if (index+1)%10==0:print(f'{index+1}/{len(jobs)} reaction searches saved; {len(rows)} candidates in latest query',flush=True)
        except Exception as error:
            errors.append({'id':job['id'],'error':str(error)})
            print(f'ERROR {job["id"]}: {error}',flush=True)
            if len(errors)>=3:break
        time.sleep(.5)
    (OUT/'errors.json').write_text(json.dumps(errors,indent=2),encoding='utf-8')
    print(f'Saved {len(list(OUT.glob("*.json")))-1} public search reports; {len(errors)} errors. Candidates require verification before publication.',flush=True)

if __name__ == "__main__":
    main()
