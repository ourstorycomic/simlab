import { predict, tf, keybox, teacher, mcq } from '../../engine/ui.js';
import { shortAns } from './vl-ui.js';

export const T81 = `
<p class="lead">Máy thổi khí ở góc sau bên trái cấp khí qua ống mềm cho ray nằm ngang giữa bàn. Tời điện ở đầu phải kéo xe qua ròng rọc với lực không đổi, đo bằng lực kế điện tử ở đầu xe.</p>

<h3>1. Quán tính và hợp lực</h3>
<p>Vật có xu hướng giữ vận tốc đang có. Theo định luật I Newton, khi vật không chịu lực hoặc các lực cân bằng, vật đang đứng yên sẽ tiếp tục đứng yên, còn vật đang chuyển động sẽ đi thẳng đều.</p>
<p>Theo định luật II Newton, gia tốc cùng hướng với hợp lực. Với cùng khối lượng, hợp lực càng lớn thì gia tốc càng lớn.
Với cùng hợp lực, vật càng nặng thì gia tốc càng nhỏ.</p>
${keybox('Định luật II Newton và trọng lượng', `
<div class="fx"><b>F<sub>hl</sub> = ma</b><b>P = mg</b></div>
<p>F<sub>hl</sub> là hợp lực (N), m là khối lượng (kg), a là gia tốc (m/s²). Trọng lượng P là độ lớn của trọng lực.
Các ví dụ lấy g = 10 m/s².</p>`)}

<h3>2. Từ sơ đồ lực đến gia tốc</h3>
<p>Vẽ các lực tác dụng lên vật, chọn chiều dương rồi cộng các thành phần lực có dấu theo phương xét.</p>
<p><b>Ví dụ như đề.</b> Ô tô khối lượng 1 000 kg tăng tốc với gia tốc 2 m/s² trên đường ngang.
Bỏ qua ma sát. Tính lực kéo của động cơ.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Chọn chiều dương theo chiều xe chạy. Trọng lực và phản lực của mặt đường cân bằng theo phương đứng.</div>
<div>Theo phương ngang, hợp lực bằng lực kéo: F = ma = 1 000·2 = <b>2 000 N</b>.</div>
</div>
<p><b>Bẫy hay gặp.</b> Xe đang chạy thẳng đều có vận tốc khác 0 nhưng gia tốc bằng 0.
Hợp lực khi đó bằng 0.</p>

${predict({
  q: 'Giữ nguyên lực kéo, tăng khối lượng xe trượt gấp đôi. Gia tốc của xe thay đổi thế nào?',
  options: ['Giảm còn một nửa', 'Tăng gấp đôi', 'Giữ nguyên', 'Giảm còn một phần tư'],
  answer: 'a',
  run: 'gapdoi',
  explain: 'a = F/m. Giữ F và thay m bằng 2m thì gia tốc còn a/2.',
})}

${tf({
  stem: 'Một xe 2 kg trên ray ngang ban đầu được kéo với hợp lực 6 N dọc theo ray.',
  items: [
    { s: 'Gia tốc ban đầu của xe có độ lớn 3 m/s².',
      a: true,
      why: 'a = 6/2 = 3 m/s².' },
    { s: 'Gia tốc ban đầu ngược chiều hợp lực.',
      a: false,
      why: 'Gia tốc cùng hướng với hợp lực.' },
    { s: 'Nếu hợp lực về 0 khi xe đang chạy, xe dừng ngay.',
      a: false,
      why: 'Khi hợp lực bằng 0, xe tiếp tục đi thẳng đều.' },
    { s: 'Trọng lượng của xe là 20 N.',
      a: true,
      why: 'P = mg = 2·10 = 20 N.' },
  ],
})}

${shortAns([
  { q: 'Xe khối lượng 3 kg chịu hợp lực 12 N dọc ray. Độ lớn gia tốc bằng bao nhiêu?',
    a: 4,
    tol: 0.01,
    unit: 'm/s²',
    why: 'a = 12/3 = 4 m/s².' },
])}

${teacher(`<p>Nhấn "Thả xe" rồi đọc t₁₂ và v₂ trên đồng hồ nối với hai cổng quang. Đối chiếu với đồ thị v–t in trên giấy trước bàn. Giữ "Lực kéo F" rồi đổi "Gia trọng" để so sánh gia tốc. Xe rỗng nặng 0,25 kg, mỗi cặp đĩa thêm 0,25 kg. Nút "Như đề: ô tô 1000 kg" chạy ô tô mẫu trên đoạn đường phía trước.</p>`)}
`;

export const T82 = `
<p class="lead">Nhấn "Rút chốt" để lò xo nén đẩy hai xe trên ray đệm khí. Phía trước, quả nặng treo dưới lực kế ở bên trái, còn khinh khí cầu ở bên phải có thể bay lên rồi lơ lửng.</p>

<h3>1. Lực, phản lực và cân bằng</h3>
<p>Khi vật 1 tác dụng lực lên vật 2, vật 2 cũng tác dụng lực lên vật 1. Hai lực cùng giá, ngược chiều và cùng độ lớn, nhưng đặt vào hai vật khác nhau.</p>
<p>Muốn xét cân bằng, hãy chọn một vật rồi cộng các lực tác dụng lên chính vật đó. Khinh khí cầu, thanh treo trong từ trường và cân dòng điện ở chương 3 đều dùng cách xét này.</p>
${keybox('Định luật III Newton và điều kiện cân bằng', `
<div class="fx"><b>F<sub>12</sub> = −F<sub>21</sub></b><b>F<sub>hl</sub> = 0 khi các lực cân bằng</b></div>
<p>Dấu trừ biểu thị hai lực tương tác ngược chiều. Với quả nặng đứng yên, lực căng hướng lên và trọng lực hướng xuống cùng tác dụng lên quả nặng.</p>`)}

<h3>2. So sánh gia tốc của hai xe</h3>
<p><b>Ví dụ như đề.</b> Hai xe 0,5 kg và 1 kg đặt trên ray ngang. Khi nhả chốt, lò xo đẩy mỗi xe với lực 3 N.
Bỏ qua lực cản. Tính độ lớn gia tốc của mỗi xe lúc đó.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Xe thứ nhất: a₁ = 3/0,5 = <b>6 m/s²</b>.</div>
<div>Xe thứ hai: a₂ = 3/1 = <b>3 m/s²</b>.</div>
<div>Hai gia tốc ngược chiều vì hai xe bị lò xo đẩy theo hai chiều ngược nhau.</div>
</div>
<p><b>Bẫy hay gặp.</b> Hai lực trong một cặp lực và phản lực đặt vào hai vật khác nhau nên không triệt tiêu nhau.
Khi xét từng xe, chỉ cộng các lực tác dụng lên xe đó.</p>

${predict({
  q: 'Khi lò xo nén đẩy hai xe ra, độ lớn lực đẩy lên xe nhẹ so với lên xe nặng thế nào?',
  options: ['Lớn gấp đôi', 'Bằng một nửa', 'Bằng nhau', 'Lớn gấp bốn'],
  answer: 'c',
  run: 'phanluc',
  explain: 'Trong mô hình, hai xe nhận lực đẩy cùng độ lớn. Xe nhẹ có gia tốc lớn hơn vì khối lượng nhỏ hơn.',
})}

${tf({
  stem: 'Một quả nặng 0,5 kg đứng yên dưới lực kế. Lấy g = 10 m/s².',
  items: [
    { s: 'Trọng lực tác dụng lên quả nặng có độ lớn 5 N.',
      a: true,
      why: 'P = 0,5·10 = 5 N.' },
    { s: 'Lực căng tác dụng lên quả nặng hướng lên.',
      a: true,
      why: 'Lực căng của móc treo hướng lên để cân bằng trọng lực hướng xuống.' },
    { s: 'Lực của lực kế lên quả nặng và lực của quả nặng lên lực kế cân bằng nhau.',
      a: false,
      why: 'Hai lực này tác dụng lên hai vật khác nhau.' },
    { s: 'Hợp lực tác dụng lên quả nặng bằng 0.',
      a: true,
      why: 'Quả nặng đứng yên nên gia tốc bằng 0.' },
  ],
})}

${shortAns([
  { q: 'Một quả nặng 0,8 kg treo đứng yên dưới lực kế. Lực kế chỉ bao nhiêu niutơn? Lấy g = 10 m/s².',
    a: 8,
    tol: 0.01,
    unit: 'N',
    why: 'Lực căng bằng trọng lượng: P = 0,8·10 = 8 N.' },
])}

${teacher(`<p>Giữ xe 1 ở 0,5 kg, dùng "Xe 2" để đổi gia trọng theo từng cặp đĩa 0,25 kg rồi so sánh đồ thị tốc độ in giấy. Lò xo đẩy mỗi xe với lực 3 N. Nhấn "Treo quả nặng" để chỉ ra P và T cân bằng trên quả nặng, còn lực quả nặng kéo móc là phản lực của T. Nhấn "Khinh khí cầu" để quan sát lực nâng lớn hơn P khi đốt mạnh và bằng P khi giảm lửa để lơ lửng.</p>`)}
`;

export const T83 = `
<p class="lead">Xe tời bên phải kéo thùng trên sàn gỗ. Ròng rọc trượt trên cần ngang để giữ dây xiên đúng góc α. Hãy xem phần nào của lực kéo sinh công khi thùng trượt ngang.</p>

<h3>1. Thành phần lực sinh công</h3>
<p>Công cho biết năng lượng được truyền khi lực làm vật dịch chuyển. Với thùng đi ngang, chỉ thành phần F·cosα dọc sàn sinh công.
Thành phần F·sinα thẳng đứng vuông góc với hướng dịch chuyển.</p>
<p>Công dương khi α nhỏ hơn 90°, bằng 0 khi α bằng 90° và âm khi α lớn hơn 90° đến 180°.
Công suất trung bình cho biết công thực hiện trong một đơn vị thời gian.</p>
${keybox('Công và công suất', `
<div class="fx"><b>A = F·s·cosα</b><b>𝒫 = A/t</b></div>
<div class="fx"><b>𝒫 = F·v</b><span class="fx-note">Khi lực cùng hướng chuyển động và tốc độ không đổi.</span></div>
<p>α là góc giữa lực và hướng dịch chuyển. Đơn vị của công là jun (J), của công suất là oát (W).</p>`)}

<h3>2. Tính công của lực kéo</h3>
<p><b>Ví dụ như đề.</b> Lực kéo 50 N hợp với phương ngang góc 60°. Thùng hàng dịch chuyển 10 m theo phương ngang trong 5 s.
Tính công và công suất trung bình của lực kéo.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Thành phần lực dọc sàn là F·cos60° = 50·0,5 = <b>25 N</b>.</div>
<div>Công của lực kéo là A = 25·10 = <b>250 J</b>.</div>
<div>Công suất trung bình là 𝒫 = 250/5 = <b>50 W</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="on-c-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 8.3a.</b> Lực kéo xiên góc α và quãng đường s theo phương ngang của thùng hàng.</figcaption>
</figure>
<p><b>Bẫy hay gặp.</b> Khi lực kéo xiên, dùng F·cosα để tính công trên sàn ngang. Góc đề cho theo độ thì tính cos theo độ.</p>

${predict({
  q: 'Thùng vẫn trượt ngang. Nếu dây kéo thẳng đứng, lực kéo sinh công bao nhiêu?',
  options: ['F·s', '0 J', '−F·s', 'F·s/2'],
  answer: 'b',
  run: 'goc90',
  explain: 'Lực kéo vuông góc với hướng dịch chuyển: cos90° = 0, nên công bằng 0.',
})}

${tf({
  stem: 'Một lực 20 N hợp với hướng dịch chuyển góc 60°. Vật đi được 6 m trong 3 s.',
  items: [
    { s: 'Thành phần lực dọc hướng dịch chuyển là 10 N.',
      a: true,
      why: 'F·cos60° = 20·0,5 = 10 N.' },
    { s: 'Lực đó sinh công 120 J.',
      a: false,
      why: 'Chỉ thành phần dọc hướng dịch chuyển sinh công: A = 10·6 = 60 J.' },
    { s: 'Công suất trung bình của lực bằng 20 W.',
      a: true,
      why: '𝒫 = 60/3 = 20 W.' },
    { s: 'Nếu lực quay đến góc 120° với hướng dịch chuyển thì công của lực là âm.',
      a: true,
      why: 'cos120° = −0,5 nên A = −60 J khi giữ độ lớn lực và quãng đường.' },
  ],
})}

${shortAns([
  { q: 'Một lực 40 N hợp góc 60° với hướng dịch chuyển. Vật đi được 5 m trong 4 s. Công suất trung bình của lực bằng bao nhiêu?',
    a: 25,
    tol: 0.01,
    unit: 'W',
    why: 'A = 40·5·0,5 = 100 J. 𝒫 = 100/4 = 25 W.' },
])}

${teacher(`<p>Chỉnh "α" và "F" rồi nhấn "Kéo thùng 10 m". Đối chiếu mũi tên F màu đỏ với F·cosα màu cam dọc sàn và F·sinα màu xám theo phương đứng. Đọc F trên lực kế số, quãng đường trên thước mét và thời gian trên đồng hồ bấm giây. Đối chiếu với bảng số đo in trước bàn. Ở góc 90°, xét công của lực kéo khi thùng đang trượt ngang.</p>`)}
`;

export const T84 = `
<p class="lead">Ở tháp phía trước bên trái, nam châm điện trên con trượt giữ quả nặng trên hộp cát. Nhấn "Thả vật" và so sánh ba cột thế năng, động năng và cơ năng bên phải.</p>

<h3>1. Năng lượng thay đổi khi vật rơi</h3>
<p>Vật chuyển động có động năng. Vật ở một độ cao so với mốc đã chọn có thế năng trọng trường.
Khi chỉ trọng lực sinh công, thế năng giảm bao nhiêu thì động năng tăng bấy nhiêu, nên tổng hai phần giữ nguyên.</p>
${keybox('Động năng, thế năng và cơ năng', `
<div class="fx"><b>Wđ = ½mv²</b><b>Wt = mgh</b><b>W = Wđ + Wt</b></div>
<div class="fx"><b>A<sub>hợp lực</sub> = Wđ₂ − Wđ₁</b><span class="fx-note">Định lí động năng.</span></div>
<p>h là độ cao tính từ mốc thế năng. Khi chỉ trọng lực sinh công, cơ năng ban đầu bằng cơ năng ở vị trí đang xét.</p>`)}

<h3>2. Chọn mốc và tính tốc độ rơi</h3>
<p><b>Ví dụ như đề.</b> Thả vật 2 kg từ độ cao 5 m. Lấy g = 10 m/s² và bỏ qua sức cản không khí.
Tính thế năng ban đầu và tốc độ khi vật chạm đất.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Chọn mặt đất làm mốc. Lúc thả, Wđ = 0 và Wt = 2·10·5 = <b>100 J</b>.</div>
<div>Khi chạm đất, Wt = 0. Từ bảo toàn cơ năng, ½·2·v² = <b>100 J</b>.</div>
<div>Suy ra v = <b>10 m/s</b>.</div>
</div>
<p><b>Bẫy hay gặp.</b> Nếu vật còn ở trên mốc thế năng, cơ năng vẫn gồm cả Wt và Wđ.
Hãy dùng độ cao hiện tại để tính Wt và dùng độ cao đã rơi để tính phần thế năng giảm.</p>

${predict({
  q: 'Khi quả nặng trong ví dụ ở độ cao 2,5 m, động năng và thế năng lần lượt bằng bao nhiêu?',
  options: ['25 J và 75 J', '75 J và 25 J', '100 J và 0 J', '50 J và 50 J'],
  answer: 'd',
  run: 'nuaduong',
  explain: 'Wt = 2·10·2,5 = 50 J. Cơ năng bằng 100 J nên Wđ = 100 − 50 = 50 J.',
})}

${tf({
  stem: 'Thả một vật 1 kg từ độ cao 4 m, lấy mặt đất làm mốc và g = 10 m/s². Bỏ qua sức cản không khí.',
  items: [
    { s: 'Cơ năng ban đầu là 40 J.',
      a: true,
      why: 'Vật thả từ nghỉ nên W = Wt = 1·10·4 = 40 J.' },
    { s: 'Ở độ cao 1 m, thế năng của vật bằng 30 J.',
      a: false,
      why: 'Wt = 1·10·1 = 10 J. 30 J là phần thế năng đã giảm.' },
    { s: 'Ở độ cao 1 m, động năng của vật bằng 30 J.',
      a: true,
      why: 'Wđ = 40 − 10 = 30 J.' },
    { s: 'Trong suốt quá trình rơi, cơ năng giảm dần.',
      a: false,
      why: 'Chỉ trọng lực sinh công nên cơ năng giữ ở 40 J.' },
  ],
})}

${shortAns([
  { q: 'Một vật 3 kg được thả từ độ cao 6 m. Động năng ở độ cao 2 m là bao nhiêu? Lấy g = 10 m/s², bỏ qua sức cản.',
    a: 120,
    tol: 0.01,
    unit: 'J',
    why: 'Wđ bằng phần thế năng giảm: 3·10·(6 − 2) = 120 J.' },
])}

${teacher(`<p>Chỉnh "h" và "m", đọc độ cao trên thước thu nhỏ 0–5 m và lấy mặt cát làm mốc thế năng. Khi vật rơi chậm ×4, đối chiếu ba cột Wt (xanh), Wđ (đỏ), W (vàng) với đồ thị năng lượng theo độ cao in trên giấy.</p>`)}
`;

export const T85 = `
<p class="lead">Nước từ hồ trên đồi bên trái qua đập và ống áp lực trong suốt tới tua-bin ở nhà máy giữa bàn. Nhìn qua mặt kính để thấy tua-bin và máy phát khi nhấn "Mở cửa van".</p>

<h3>1. Từ thế năng của nước đến điện năng</h3>
<p>Nước ở hồ cao có thế năng trọng trường. Khi chảy xuống, nước tăng động năng, làm quay tua-bin để máy phát tạo ra điện đưa lên đường dây.
Mỗi khâu có hao phí, nên nhà máy chỉ chuyển được một phần năng lượng ban đầu thành điện năng.</p>
${keybox('Hiệu suất và công suất thủy điện', `
<div class="fx"><b>H = W<sub>có ích</sub>/W<sub>toàn phần</sub></b><b>H = 𝒫<sub>có ích</sub>/𝒫<sub>toàn phần</sub></b></div>
<div class="fx"><b>𝒫<sub>cơ</sub> = (mgh)/t</b><b>𝒫<sub>điện</sub> = H·𝒫<sub>cơ</sub></b></div>
<p>m là khối lượng nước chảy qua trong thời gian t. Khối lượng nước mỗi giây là m/t, tính bằng kg/s.
Khi có hao phí, H nhỏ hơn 1.</p>`)}

<h3>2. Tính công suất máy phát</h3>
<p><b>Ví dụ như đề.</b> Mỗi giây có 1 000 kg nước chảy từ độ cao 100 m xuống tua-bin.
Hiệu suất nhà máy là 80 %, lấy g = 10 m/s². Tính công suất điện.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Trong 1 s, 1 000 kg nước mất 1 000 000 J thế năng.</div>
<div>Công suất cơ của dòng nước: 𝒫<sub>cơ</sub> = 1 000·10·100 = <b>1 000 000 W</b>.</div>
<div>Công suất điện: 𝒫<sub>điện</sub> = 0,8·1 000 000 = <b>800 000 W = 0,8 MW</b>.</div>
</div>
<p><b>Bẫy hay gặp.</b> Tích của khối lượng nước mỗi giây, g và h cho công suất cơ. Muốn tính công suất điện, nhân thêm H, viết 80 % thành 0,8.</p>

${predict({
  q: 'Tăng độ cao hồ từ 100 m lên 200 m, giữ lưu lượng và hiệu suất như ví dụ. Công suất điện đạt bao nhiêu?',
  options: ['1,6 MW', '0,4 MW', '0,8 MW', '2 MW'],
  answer: 'a',
  run: 'gapdoih',
  explain: 'Khi h gấp đôi, công suất cơ gấp đôi. Giữ H nên công suất điện cũng gấp đôi: 2·0,8 = 1,6 MW.',
})}

${tf({
  stem: 'Mỗi giây có 200 kg nước chảy xuống tua-bin từ độ cao 50 m. Lấy g = 10 m/s², hiệu suất 75 %.',
  items: [
    { s: 'Công suất cơ của dòng nước là 100 kW.',
      a: true,
      why: '𝒫<sub>cơ</sub> = 200·10·50 = 100 000 W = 100 kW.' },
    { s: 'Công suất điện cũng bằng 100 kW.',
      a: false,
      why: 'Công suất điện chỉ bằng 0,75·100 = 75 kW.' },
    { s: 'Công suất hao phí là 25 kW.',
      a: true,
      why: 'Phần hao phí có công suất 100 − 75 = 25 kW.' },
    { s: 'Nếu chỉ tăng lưu lượng gấp đôi, công suất điện tăng gấp đôi.',
      a: true,
      why: 'Khi giữ h và H, công suất điện tỉ lệ với khối lượng nước chảy qua mỗi giây.' },
  ],
})}

${shortAns([
  { q: 'Mỗi giây có 300 kg nước chảy từ độ cao 60 m. Hiệu suất là 80 %, g = 10 m/s². Công suất điện bằng bao nhiêu kilôoát?',
    a: 144,
    tol: 0.01,
    unit: 'kW',
    why: '𝒫<sub>điện</sub> = 0,8·300·10·60 = 144 000 W = 144 kW.' },
])}

${teacher(`<p>Cho học sinh lần theo dòng nước đến kênh xả và đường điện từ máy phát qua trạm biến áp, cột điện đến khu nhà sáng đèn bên phải. Dùng dải năng lượng in giấy để chỉ phần hao phí. Giữ hai thanh trượt rồi lần lượt đổi "h", "Lưu lượng" hoặc "H".</p>`)}
`;

export const T86 = `
<p class="lead">Chấm sơn đỏ trên cánh quạt bàn bên trái quay trong mặt phẳng hướng về em. Nhấn "Bật quạt" rồi dùng "Đèn chớp" ở phía trước bên phải để quan sát hai mũi tên trên chấm sơn.</p>

<h3>1. Vì sao quay đều vẫn có gia tốc?</h3>
<p>Trong chuyển động tròn đều, quỹ đạo là đường tròn và tốc độ giữ nguyên. Vận tốc luôn tiếp tuyến với quỹ đạo nên hướng của nó thay đổi liên tục.
Gia tốc hướng tâm luôn chỉ về tâm quỹ đạo.</p>
<p>Tốc độ góc ω cho biết góc quét trong một đơn vị thời gian. Một vòng quét 2π rad, nên nếu quạt quay n vòng/phút thì mỗi giây quạt quay n/60 vòng.</p>
${keybox('Tốc độ góc, tốc độ và gia tốc hướng tâm', `
<div class="fx"><b>ω = 2π/T = 2πf</b><b>ω = 2π·(n/60)</b></div>
<div class="fx"><b>v = ωr</b><b>a<sub>ht</sub> = v²/r = ω²r</b><b>F<sub>ht</sub> = ma<sub>ht</sub></b></div>
<p>ω tính bằng rad/s, chu kì T bằng s, tần số f bằng Hz hoặc vòng/s và bán kính r bằng m.</p>`)}

<h3>2. Tính các đại lượng tại một điểm trên cánh quạt</h3>
<p><b>Ví dụ như đề.</b> Một điểm trên cánh quạt cách trục 0,5 m và quay đều 2 vòng/s.
Tính tốc độ góc, tốc độ và gia tốc hướng tâm.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Tốc độ góc: ω = 2π·2 = <b>4π rad/s</b>.</div>
<div>Tốc độ: v = 4π·0,5 = <b>2π m/s ≈ 6,28 m/s</b>.</div>
<div>Gia tốc hướng tâm: a<sub>ht</sub> = (4π)²·0,5 = 8π² m/s² ≈ <b>79 m/s²</b>.</div>
</div>
<p><b>Bẫy hay gặp.</b> Tốc độ không đổi vẫn có gia tốc vì vận tốc đổi hướng. Khi số liệu là vòng/phút, phải chia cho 60 để có số vòng mỗi giây trước khi nhân 2π.</p>

${predict({
  q: 'Trên cùng một quạt đang quay đều, dời chấm sơn ra xa trục gấp đôi. Tốc độ và gia tốc hướng tâm của chấm đổi thế nào?',
  options: ['Cả hai giữ nguyên', 'Chỉ tốc độ gấp đôi', 'Cả hai gấp đôi', 'Tốc độ gấp đôi, gia tốc gấp bốn'],
  answer: 'c',
  run: 'gapdoir',
  explain: 'Cùng một quạt nên ω giữ nguyên. Cả v = ωr và a<sub>ht</sub> = ω²r đều tỉ lệ thuận với r.',
})}

${tf({
  stem: 'Một điểm cách trục quạt 0,5 m, quạt quay đều 60 vòng/phút.',
  items: [
    { s: 'Tần số quay là 1 Hz.',
      a: true,
      why: '60 vòng/phút bằng 1 vòng/s.' },
    { s: 'Tốc độ góc là 60π rad/s.',
      a: false,
      why: 'ω = 2π·(60/60) = 2π rad/s.' },
    { s: 'Tốc độ của điểm là π m/s.',
      a: true,
      why: 'v = 2π·0,5 = π m/s.' },
    { s: 'Gia tốc bằng 0 vì tốc độ không đổi.',
      a: false,
      why: 'Vận tốc đổi hướng nên có gia tốc a<sub>ht</sub> = (2π)²·0,5 = 2π² m/s².' },
  ],
})}

${shortAns([
  { q: 'Một quạt quay 120 vòng/phút. Chu kì quay bằng bao nhiêu giây?',
    a: 0.5,
    tol: 0.01,
    unit: 's',
    why: 'f = 120/60 = 2 Hz. T = 1/2 = 0,5 s.' },
])}

${teacher(`<p>Đèn chớp làm cánh quạt trông như đứng yên để học sinh nhận ra mũi tên vận tốc tiếp tuyến màu xanh và mũi tên gia tốc hướng tâm màu đỏ. Đọc số vòng/phút trên máy đo laser phía sau bên phải và đối chiếu với bảng số in giấy. Giữ "Tốc độ quay" rồi đổi "r" để so sánh độ lớn hai mũi tên.</p>`)}
`;

export const T87 = `
<p class="lead">Đèn chiếu từ trên xuống, in bóng chốt vàng trên đĩa quay đứng bên trái lên màn mờ có thước cm bên dưới. Bên phải, con lắc dao động cùng pha với bóng và bút vẽ x(t) lên băng giấy chạy về phía em.</p>

<h3>1. Từ điểm quay đều đến hình chiếu</h3>
<p>Chiếu một điểm chuyển động tròn đều lên một đường kính. Tọa độ của hình chiếu bằng bán kính nhân với cos của góc quay, vì thế hình chiếu dao động điều hòa.
Li độ x là tọa độ có dấu tính từ vị trí cân bằng (VTCB).</p>
<p>Khung dây quay đều cũng cho điện áp biến thiên theo quy luật hình sin như ở chương 5.</p>
${keybox('Phương trình li độ', `
<div class="fx"><b>x = Acos(ωt + φ)</b><b>ω = 2π/T = 2πf</b></div>
<ul>
  <li>A là biên độ, tức độ lệch lớn nhất khỏi VTCB. T là chu kì, thời gian thực hiện một dao động.</li>
  <li>f là tần số, số dao động trong một giây. ω là tần số góc, tính bằng rad/s.</li>
  <li>ωt + φ là pha tại thời điểm t. φ là pha ban đầu, tức pha tại t = 0.</li>
</ul>`)}

<h3>2. Đọc phương trình li độ</h3>
<p><b>Ví dụ như đề.</b> Cho x = 4cos(2πt) cm, với t tính bằng giây. Tìm A, T, f và φ.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Biên độ là hệ số trước cos: A = <b>4 cm</b>.</div>
<div>Hệ số của t là ω = 2π rad/s nên T = 2π/(2π) = <b>1 s</b>.</div>
<div>Tần số là f = 1/T = <b>1 Hz</b>.</div>
<div>Phần pha không phụ thuộc t bằng 0 nên φ = <b>0 rad</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="on-g-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 8.7a.</b> Hình chiếu trên trục x của điểm quay đều và đồ thị li độ theo thời gian.</figcaption>
</figure>
<p><b>Bẫy hay gặp.</b> Khi tính cos(ωt + φ), chuyển máy tính sang chế độ radian (R).
Biên độ là độ lệch lớn nhất tính từ VTCB, còn khoảng cách giữa hai biên là 2A.</p>

${predict({
  q: 'Ở vị trí nào của chốt trên đĩa thì bóng trên thước đi qua VTCB?',
  options: ['Mép trái hoặc mép phải', 'Chỉ ở mép phải', 'Mọi vị trí', 'Đỉnh hoặc đáy đĩa'],
  answer: 'd',
  run: 'chieu',
  explain: 'Ở đỉnh hoặc đáy đĩa, pha là ±π/2 theo một vòng quay. Hình chiếu lên đường kính ngang nằm ở tâm, nên x = 0.',
})}

${tf({
  stem: 'Một vật có li độ x = 6cos(4πt) cm, với t tính bằng giây.',
  items: [
    { s: 'Biên độ là 6 cm.',
      a: true,
      why: 'Hệ số đứng trước cos là A = 6 cm.' },
    { s: 'Khoảng cách giữa hai biên là 6 cm.',
      a: false,
      why: 'Hai biên có li độ −6 cm và +6 cm nên cách nhau 12 cm.' },
    { s: 'Chu kì là 0,5 s.',
      a: true,
      why: 'T = 2π/(4π) = 0,5 s.' },
    { s: 'Tại t = 0, vật ở vị trí cân bằng.',
      a: false,
      why: 'x(0) = 6·cos0 = 6 cm, tức vật ở biên dương.' },
  ],
})}

${shortAns([
  { q: 'Vật dao động theo x = 3cos(6πt) cm. Tần số bằng bao nhiêu héc?',
    a: 3,
    tol: 0.01,
    unit: 'Hz',
    why: 'f = ω/(2π) = 6π/(2π) = 3 Hz.' },
])}

${teacher(`<p>Cho học sinh so sánh bóng trên thước với vị trí của con lắc và nét bút trên băng giấy. Đổi lần lượt "A", "T" và "φ" để quan sát biên độ, nhịp lặp lại và vị trí lúc bắt đầu. Nhấn "Xoá băng giấy" trước khi ghi lại.</p>`)}
`;

export const T88 = `
<p class="lead">Con lắc lò xo nằm ngang dao động trên thước cm có số 0 ở VTCB. Hãy nhìn mũi tên vận tốc màu xanh và mũi tên gia tốc màu đỏ khi vật qua VTCB hoặc tới biên.</p>

<h3>1. Li độ, vận tốc và gia tốc</h3>
<p>Ở biên, vật đổi chiều nên vận tốc tức thời bằng 0. Gia tốc khi đó hướng về vị trí cân bằng và có độ lớn lớn nhất.
Qua vị trí cân bằng, tốc độ lớn nhất còn gia tốc bằng 0.</p>
<p>Vận tốc sớm pha π/2 so với li độ, tức đạt cực đại dương trước li độ một phần tư chu kì.
Gia tốc ngược pha với li độ và luôn trái dấu với li độ khi vật ở ngoài vị trí cân bằng.</p>
${keybox('Ba phương trình và các giá trị cực đại', `
<div class="fx"><b>x = Acos(ωt + φ)</b><b>v = −Aωsin(ωt + φ)</b><b>a = −ω²x</b></div>
<div class="fx"><b>v<sub>max</sub> = Aω</b><b>a<sub>max</sub> = ω²A</b><b>A² = x² + v²/ω²</b></div>
<p>Dùng cùng đơn vị độ dài cho x và A. Nếu x tính bằng cm thì v tính bằng cm∕s và a tính bằng cm∕s².</p>`)}

<h3>2. Đọc thông số rồi tính cực đại</h3>
<p><b>Ví dụ như đề.</b> Cho x = 5cos(4πt) cm. Tính chu kì, tần số, tốc độ cực đại và độ lớn gia tốc cực đại.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Đọc từ phương trình: A = <b>5 cm</b>, ω = <b>4π rad/s</b>.</div>
<div>T = 2π/(4π) = <b>0,5 s</b>.</div>
<div>f = 1/0,5 = <b>2 Hz</b>.</div>
<div>v<sub>max</sub> = 5·4π = 20π cm∕s ≈ <b>62,8 cm∕s</b>.</div>
<div>a<sub>max</sub> = (4π)²·5 = 80π² cm∕s² ≈ <b>790 cm∕s²</b>.</div>
</div>
<p><b>Bẫy hay gặp.</b> Tại biên, chính độ lớn gia tốc đạt cực đại. Tốc độ cực đại xảy ra ở vị trí cân bằng.</p>

${predict({
  q: 'Khi con lắc lò xo ở một trong hai biên, vận tốc và độ lớn gia tốc có đặc điểm gì?',
  options: ['Cả hai bằng 0', 'v = 0 và |a| lớn nhất', 'Tốc độ lớn nhất và a = 0', 'Cả hai cùng có độ lớn lớn nhất'],
  answer: 'b',
  run: 'bien',
  explain: 'Ở biên, pha bằng 0 hoặc π theo một chu kì. Sin của pha bằng 0 và |x| = A, nên v = 0 và |a| = ω²A.',
})}

${tf({
  stem: 'Xét vật có x = 4cos(2πt) cm.',
  items: [
    { s: 'Tốc độ cực đại của vật là 8π cm∕s.',
      a: true,
      why: 'v<sub>max</sub> = 4·2π = 8π cm∕s.' },
    { s: 'Tại t = 0, gia tốc là +16π² cm∕s².',
      a: false,
      why: 'Tại t = 0, x = +4 cm nên a = −(2π)²·4 = −16π² cm∕s².' },
    { s: 'Khi x = 0, độ lớn vận tốc đạt cực đại.',
      a: true,
      why: 'Qua vị trí cân bằng, |v| = Aω.' },
    { s: 'Gia tốc cùng pha với li độ.',
      a: false,
      why: 'a = −ω²x, tức a ngược pha với x.' },
  ],
})}

${shortAns([
  { q: 'Tại một thời điểm, x = 3 cm và v = 16π cm∕s. Biết ω = 4π rad/s. Biên độ bằng bao nhiêu xentimét?',
    a: 5,
    tol: 0.01,
    unit: 'cm',
    why: 'A = √(3² + (16π/(4π))²) = √(9 + 16) = 5 cm.' },
])}

${teacher(`<p>Nhấn "Dừng ở biên" và "Dừng ở VTCB" để đối chiếu hai mũi tên với x, v, a trên bộ ghi số liệu phía sau, nối với cảm biến ở đầu phải. Ở hai biên, gia tốc đổi hướng theo dấu của x và có cùng độ lớn ω²A.</p>`)}
`;

export const T89 = `
<p class="lead">Bút trên quả nặng của con lắc lò xo treo bên phải vẽ lên băng giấy đứng. Băng chạy sang trái nên đọc thời gian từ trái sang phải. Dùng "Đo A" và "Đo T" để đọc biên độ và chu kì.</p>

<h3>1. Đọc cả hai trục</h3>
<p>Trên trục li độ, đo biên độ từ đường x = 0 đến đỉnh. Trên trục thời gian, khoảng cách giữa hai đỉnh liên tiếp cho chu kì.
Để tìm pha ban đầu, đọc cả li độ x₀ và chiều biến thiên của đồ thị tại t = 0.</p>
<p>Với pha chọn trong đoạn từ −π đến π, nếu x đang tăng thì φ âm, nếu x đang giảm thì φ dương.
Nếu điểm đầu ở một biên, φ bằng 0 ở biên dương và bằng ±π ở biên âm.</p>
${keybox('Từ đồ thị đến phương trình', `
<div class="fx"><b>ω = 2π/T</b><b>cosφ = x₀/A</b><b>x = Acos(ωt + φ)</b></div>
<p>Cùng một x₀ ở giữa hai biên có thể ứng với hai pha. Chiều của nét đồ thị tại t = 0 cho biết cần lấy dấu nào.</p>`)}

<h3>2. Viết phương trình từ đồ thị</h3>
<p><b>Ví dụ như đề.</b> Đồ thị có biên độ 4 cm, hai đỉnh liên tiếp cách nhau 0,2 s. Tại t = 0, x = 2 cm và đang tăng.
Viết phương trình li độ.</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Chu kì T = <b>0,2 s</b>, nên ω = 2π/0,2 = <b>10π rad/s</b>.</div>
<div>cosφ = 2/4 = 1/2. Đồ thị đang đi lên tại t = 0 nên chọn φ = <b>−π/3</b>.</div>
<div>Phương trình là <b>x = 4cos(10πt − π/3) cm</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="on-i-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 8.9a.</b> Đồ thị li độ theo thời gian của ví dụ, với x₀ = 2 cm trên nhánh đang tăng.</figcaption>
</figure>
<p><b>Bẫy hay gặp.</b> Để máy tính ở chế độ radian (R) khi tìm φ. Kết quả từ cos⁻¹ chỉ cho độ lớn của pha trong đoạn đã chọn, nên cần nhìn thêm nhánh đang tăng hay giảm.</p>

${predict({
  q: 'Trên đồ thị như đề, x₀ = 2 cm, A = 4 cm và li độ đang tăng. Pha ban đầu là bao nhiêu?',
  options: ['−π/3', 'π/3', '−π/6', 'π/6'],
  answer: 'a',
  run: 'phaban',
  explain: 'cosφ = 1/2 nên |φ| = π/3. Li độ đang tăng nên chọn φ = −π/3.',
})}

${tf({
  stem: 'Một đồ thị li độ đạt 6 cm ở đỉnh. Hai đỉnh liên tiếp ở t = 0,1 s và t = 0,5 s. Tại t = 0, x = 0 và đang giảm.',
  items: [
    { s: 'Biên độ bằng 6 cm.',
      a: true,
      why: 'Đo từ đường x = 0 đến đỉnh được 6 cm.' },
    { s: 'Chu kì bằng 0,5 s.',
      a: false,
      why: 'Chu kì là hiệu hai thời điểm: 0,5 − 0,1 = 0,4 s.' },
    { s: 'Tần số góc bằng 5π rad/s.',
      a: true,
      why: 'ω = 2π/0,4 = 5π rad/s.' },
    { s: 'Pha ban đầu bằng −π/2.',
      a: false,
      why: 'x₀ = 0 và đồ thị đi xuống, nên φ = π/2.' },
  ],
})}

${shortAns([
  { q: 'Hai đỉnh liên tiếp của đồ thị ở t = 0,15 s và t = 0,65 s. Tần số dao động bằng bao nhiêu héc?',
    a: 2,
    tol: 0.01,
    unit: 'Hz',
    why: 'T = 0,65 − 0,15 = 0,5 s. f = 1/T = 2 Hz.' },
])}

${teacher(`<p>Nhấn "Ghi 2 chu kì" rồi dùng "Đo A" để đo từ đường VTCB đến đỉnh và "Đo T" để đo giữa hai đỉnh liên tiếp. Dùng dấu x(0) để đọc li độ ban đầu và nhìn độ dốc ở đó để chọn dấu của φ.</p>`)}
`;

export const T810 = `
<p class="lead">Ở Trạm A, kim trên mâm đứng quay ngược chiều kim đồng hồ, còn hạt đỏ là hình chiếu trên trục x. Ở Trạm B, mâm nhỏ tô hai cung ứng với thời gian đèn xoay chiều sáng.</p>

<h3>1. Từ góc quét đến thời gian</h3>
<p>Đánh dấu điểm đầu và điểm cuối trên vòng tròn sao cho hình chiếu khớp với li độ và chiều chuyển động.
Kim quay đều nên thời gian đi qua một cung chiếm cùng tỉ lệ của chu kì như góc quét của cung đó so với 2π.</p>
${keybox('Thời gian ứng với góc quét', `
<div class="fx"><b>Δt = Δφ/ω</b><b>Δt = (Δφ/(2π))·T</b><span class="fx-note">Δφ tính bằng radian.</span></div>
<ul>
  <li>Từ biên dương A đến A/2, góc quét π/3, thời gian T/6.</li>
  <li>Đi tiếp từ A/2 về 0, góc quét π/6, thời gian T/12.</li>
  <li>Từ biên về vị trí cân bằng lần đầu, góc quét π/2, thời gian T/4.</li>
</ul>`)}

<h3>2. Tính thời gian đèn sáng trong một chu kì</h3>
<p><b>Ví dụ như đề.</b> Điện áp u = 220√2·cos(100πt) V đặt vào đèn. Đèn sáng khi |u| ≥ 110√2 V.
Trong một chu kì, đèn sáng bao lâu?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Chu kì điện áp: T = 2π/(100π) = <b>0,02 s</b>.</div>
<div>Ngưỡng sáng bằng nửa biên độ. Từ mỗi đỉnh dương hoặc âm đến một đầu cung sáng, góc quét là <b>π/3</b>.</div>
<div>Có hai cung sáng, mỗi cung rộng 2π/3, nên tổng góc quét khi đèn sáng là <b>4π/3</b>.</div>
<div>Thời gian sáng: Δt = (2/3)·0,02 ≈ <b>0,0133 s</b>.</div>
</div>
<figure class="vl-fig">
  <canvas id="on-j-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 8.10a.</b> Cung quét từ x₁ tới x₂ trên vòng tròn lượng giác và thời gian Δt tương ứng (vẽ theo trạm A).</figcaption>
</figure>
<p><b>Bẫy hay gặp.</b> Từ A/2 về 0 chỉ quét π/6. Với bóng đèn có điều kiện |u|, cần cộng cả cung quanh đỉnh dương lẫn cung quanh đỉnh âm.</p>

${predict({
  q: 'Với điện áp và ngưỡng trong ví dụ, đèn sáng bao lâu trong mỗi chu kì?',
  options: ['Khoảng 0,0033 s', 'Khoảng 0,0067 s', 'Khoảng 0,0133 s', 'Đúng 0,02 s'],
  answer: 'c',
  run: 'densang',
  explain: 'Hai cung sáng có tổng góc 4π/3, chiếm 2/3 vòng. Đèn sáng trong 2T/3 ≈ 0,0133 s.',
})}

${tf({
  stem: 'Vật dao động điều hòa bắt đầu ở biên dương và đi về phía vị trí cân bằng. Dao động có chu kì T.',
  items: [
    { s: 'Từ A đến A/2 lần đầu, góc quét bằng π/3.',
      a: true,
      why: 'Pha tăng từ 0 đến π/3 vì cos(π/3) = 1/2.' },
    { s: 'Từ A/2 đi tiếp về 0 mất T/6.',
      a: false,
      why: 'Góc quét là π/2 − π/3 = π/6, nên thời gian là T/12.' },
    { s: 'Từ A đến 0 lần đầu mất T/4.',
      a: true,
      why: 'Góc quét π/2 chiếm một phần tư vòng.' },
    { s: 'Từ A đến −A lần đầu mất nửa chu kì.',
      a: true,
      why: 'Kim quét nửa vòng, tức π rad.' },
  ],
})}

${shortAns([
  { q: 'Dao động có chu kì 0,6 s. Đi từ biên dương đến li độ A/2 lần đầu mất bao nhiêu giây?',
    a: 0.1,
    tol: 0.01,
    unit: 's',
    why: 'Góc quét π/3 chiếm 1/6 vòng, nên Δt = 0,6/6 = 0,1 s.' },
])}

${teacher(`<p>Ở Trạm A, chọn "x₁", "x₂", chiều và "T" rồi nhấn "Quét cung x₁ → x₂". Nửa trên ứng với x đang giảm, nửa dưới ứng với x đang tăng. Đối chiếu Δt với bảng thời gian in giấy. Nhấn "Sang trạm B: đèn xoay chiều" để xem nguồn phát chậm, hai cung |u| ≥ U₀/2 và thời gian đèn sáng trên màn hình.</p>`)}
`;

export const T811 = `
<p class="lead">Cảm biến ở đầu phải của con lắc nối với màn hình máy tính phía sau. Ba đồ thị x (xanh mực), v (xanh lá), a (đỏ) dùng chung trục t và có đường thời gian dọc màu xanh.</p>

<h3>1. Đọc nhiều đồ thị tại cùng một thời điểm</h3>
<p>Kẻ một đường thẳng đứng qua thời điểm cần xét. Mỗi giao điểm cho một giá trị theo thang riêng của đại lượng đó.
Đối chiếu các đỉnh và các điểm qua 0 để nhận biết quan hệ pha.</p>
<p>Vận tốc đạt cực đại dương trước li độ một phần tư chu kì. Li độ và gia tốc ngược pha, nên khi một đồ thị đạt đỉnh dương thì đồ thị kia ở đáy.
Với cặp đại lượng ở chương 4–5, suất điện động e trễ pha π/2 so với từ thông Φ.</p>
${keybox('Quan hệ pha trên cùng trục thời gian', `
<div class="fx"><b>v sớm pha π/2 so với x</b><b>a ngược pha với x</b></div>
<div class="fx"><b>a = −ω²x</b><span class="fx-note">Khi x = ±A thì v = 0.</span></div>
<p>So thời điểm các đỉnh để tìm độ lệch pha. Đọc theo đúng thang và đơn vị của từng đồ thị khi cần giá trị.</p>`)}

<h3>2. Suy ra v và a từ li độ</h3>
<p><b>Ví dụ như đề.</b> Trên cùng một trục thời gian có đồ thị x(t) và v(t). Tại thời điểm x đạt cực đại dương, v và a bằng bao nhiêu?</p>
<div class="sol"><div class="sol-h">Giải</div>
<div>Đỉnh dương của đồ thị li độ ứng với x = <b>+A</b>.</div>
<div>Vật ở biên nên đồ thị vận tốc qua 0 tại thời điểm đó: <b>v = 0</b>.</div>
<div>Từ a = −ω²x, suy ra <b>a = −ω²A</b>, hướng về vị trí cân bằng và có độ lớn cực đại.</div>
</div>
<figure class="vl-fig">
  <canvas id="on-k-fig" style="width:100%;aspect-ratio:560/250;display:block"></canvas>
  <figcaption><b>Hình 8.11a.</b> Ba đồ thị x, v, a xếp chồng, dùng chung trục t để đối chiếu các giá trị.</figcaption>
</figure>
<p><b>Bẫy hay gặp.</b> Đỉnh của đồ thị x là lúc vật đổi chiều và v = 0. Đỉnh của đồ thị v nằm ở một thời điểm khác, lúc x = 0.</p>

${predict({
  q: 'Dùng thanh trượt "t" đưa đường thời gian đến đỉnh dương của đồ thị li độ. Vận tốc và gia tốc khi đó bằng bao nhiêu?',
  options: ['v = Aω và a = 0', 'v = 0 và a = +ω²A', 'v = −Aω và a = 0', 'v = 0 và a = −ω²A'],
  answer: 'd',
  run: 'xmax',
  explain: 'Tại biên dương, v = 0 và gia tốc có độ lớn cực đại, hướng từ biên dương về vị trí cân bằng nên a = −ω²A.',
})}

${tf({
  stem: 'Ba đồ thị x, v, a của cùng một dao động dùng chung trục thời gian.',
  items: [
    { s: 'Khi x = −A, gia tốc bằng +ω²A.',
      a: true,
      why: 'Thay x = −A vào a = −ω²x.' },
    { s: 'Đỉnh dương của v trùng với đỉnh dương của x.',
      a: false,
      why: 'Vận tốc sớm pha π/2 nên đỉnh dương của v đến trước đỉnh dương liền sau của x một phần tư chu kì.' },
    { s: 'Khi v đạt cực đại dương, a bằng 0.',
      a: true,
      why: 'Khi v = Aω thì x = 0, nên a = 0.' },
    { s: 'Khi x và a đều khác 0, chúng trái dấu.',
      a: true,
      why: 'Hệ số −ω² nối hai đại lượng luôn âm.' },
  ],
})}

${shortAns([
  { q: 'Đường thời gian đang ở nơi x = +3 cm. Biết ω = 4 rad/s. Gia tốc có dấu tại đó bằng bao nhiêu?',
    a: -48,
    tol: 0.01,
    unit: 'cm∕s²',
    why: 'a = −ω²x = −4²·3 = −48 cm∕s².' },
])}

${teacher(`<p>Dùng thanh trượt "t" hoặc nhấn "x = +A", "x = 0, đang giảm" hay "x = −A" để đối chiếu ba đồ thị với vị trí con lắc. Cho học sinh tìm lúc vật qua VTCB theo chiều dương. Nhấn "Thêm Φ – e" để xem hàng thứ tư với Φ nét liền và e nét đứt, trễ pha π/2 so với Φ.</p>`)}
`;

export const T812 = `
<p class="lead">Làm các câu bên dưới rồi chọn một trong bốn nút "Trạm A", "Trạm B", "Trạm C", "Trạm D". Nhấn "Kiểm chứng" để đối chiếu kết quả với mô hình của trạm đang mở.</p>

<h3>1. Công thức cần dùng</h3>
${keybox('Bốn nhóm kiến thức', `
<p><b>Lực.</b> Hợp lực gây gia tốc. Khi xét cân bằng, chỉ cộng các lực đặt lên cùng một vật.</p>
<div class="fx"><b>F<sub>hl</sub> = ma</b><b>P = mg</b></div>
<p><b>Năng lượng.</b> Công phụ thuộc thành phần lực dọc hướng dịch chuyển. Cơ năng bảo toàn khi chỉ trọng lực sinh công.</p>
<div class="fx"><b>A = F·s·cosα</b><b>𝒫 = A/t</b><b>H = W<sub>có ích</sub>/W<sub>toàn phần</sub></b><b>W = ½mv² + mgh</b></div>
<p><b>Chuyển động tròn đều.</b> Vận tốc tiếp tuyến, gia tốc hướng vào tâm. Đổi vòng/phút sang vòng/s trước khi tính ω.</p>
<div class="fx"><b>ω = 2πf = 2π/T</b><b>v = ωr</b><b>a<sub>ht</sub> = ω²r</b></div>
<p><b>Dao động.</b> Đọc A, T và φ từ đồ thị. Ở biên, v = 0. Ở vị trí cân bằng, a = 0.
Góc quét cho biết thời gian đã trôi qua.</p>
<div class="fx"><b>x = Acos(ωt + φ)</b><b>v = −Aωsin(ωt + φ)</b><b>a = −ω²x</b><b>Δt = Δφ/ω</b></div>`)}

<h3>Phần I. Trắc nghiệm nhiều phương án</h3>
${mcq([
  { q: 'Một vật 4 kg chịu hợp lực 12 N theo chiều dương. Cặp lực và phản lực trong một tương tác đặt vào hai vật nào? Gia tốc của vật là bao nhiêu?',
    options: ['Cùng một vật, 3 m/s²', 'Hai vật khác nhau, 3 m/s²', 'Hai vật khác nhau, 48 m/s²', 'Cùng một vật, 48 m/s²'],
    answer: 'b', explain: 'Lực và phản lực đặt vào hai vật khác nhau. Gia tốc được tính từ hợp lực lên vật đang xét: a = 12/4 = 3 m/s².' },
  { q: 'Một lực 40 N kéo vật đi 5 m trong 2 s, tạo góc 60° với hướng dịch chuyển. Công và công suất trung bình của lực bằng bao nhiêu?',
    options: ['200 J và 100 W', '100 J và 200 W', '0 J và 0 W', '100 J và 50 W'],
    answer: 'd', explain: 'A = 40·5·cos60° = 100 J. 𝒫 = 100/2 = 50 W.' },
  { q: 'Mỗi giây có 2 kg nước rơi từ nghỉ qua độ cao 2 m. Lấy g = 10 m/s², bỏ qua sức cản. Động năng của 2 kg nước khi tới tua-bin bằng bao nhiêu? Nếu nhà máy chuyển 80 % công suất cơ của dòng nước thành điện thì công suất điện bằng bao nhiêu?',
    options: ['40 J và 32 W', '20 J và 16 W', '40 J và 50 W', '40 J và 8 W'],
    answer: 'a', explain: 'Động năng tăng bằng thế năng giảm: 2·10·2 = 40 J. Mỗi giây dòng nước mang 40 J tới tua-bin, nên công suất điện là 0,8·40 = 32 W.' },
  { q: 'Một điểm cách trục 0,25 m quay đều 120 vòng/phút. Tốc độ và gia tốc hướng tâm của điểm bằng bao nhiêu?',
    options: ['π/2 m/s và π² m/s²', 'π m/s và 2π² m/s²', 'π m/s và 4π² m/s²', '2π m/s và 4π² m/s²'],
    answer: 'c', explain: '120 vòng/phút bằng 2 vòng/s nên ω = 4π rad/s. v = 4π·0,25 = π m/s và a<sub>ht</sub> = (4π)²·0,25 = 4π² m/s².' },
  { q: 'Đồ thị li độ có biên độ 4 cm, hai đỉnh liên tiếp cách nhau 1 s. Tại t = 0, x = 2 cm và đang tăng. Pha ban đầu và tốc độ cực đại bằng bao nhiêu?',
    options: ['π/3 và 8π cm∕s', '−π/3 và 4π cm∕s', 'π/6 và 8π cm∕s', '−π/3 và 8π cm∕s'],
    answer: 'd', explain: 'cosφ = 1/2 và x đang tăng, nên φ = −π/3. T = 1 s cho ω = 2π rad/s, vậy v<sub>max</sub> = 4·2π = 8π cm∕s.' },
  { q: 'Trên ba đồ thị x, v, a dùng chung trục thời gian, tại đỉnh dương của x thì v và a bằng bao nhiêu? Kể từ đỉnh đó, mất bao lâu để vật đến vị trí cân bằng lần đầu?',
    options: ['v = 0, a = −ω²A và T/4', 'v = 0, a = +ω²A và T/4', 'v = Aω, a = 0 và T/2', 'v = 0, a = −ω²A và T/6'],
    answer: 'a', explain: 'Ở x = +A, v = 0 và a = −ω²A. Từ +A đến 0, kim quét π/2, nên thời gian là T/4.' },
])}

<h3>Phần II. Đúng/Sai</h3>
${tf({
  stem: 'Trạm A. Ô tô 1 200 kg xuất phát từ nghỉ trên đường ngang. Lực kéo không đổi 3 000 N, lực cản không đổi 600 N, lấy g = 10 m/s².',
  items: [
    { s: 'Hợp lực tác dụng lên xe có độ lớn 2 400 N.',
      a: true,
      why: 'Theo phương ngang, lực kéo và lực cản ngược chiều nên hợp lực là 3 000 − 600 = 2 400 N.' },
    { s: 'Gia tốc của xe là 2 m/s².',
      a: true,
      why: 'a = 2 400/1 200 = 2 m/s² theo hướng kéo.' },
    { s: 'Lực của mặt đường lên xe và lực của xe lên mặt đường cân bằng nhau nên xe đứng yên theo phương đứng.',
      a: false,
      why: 'Hai lực này đặt vào hai vật khác nhau. Theo phương đứng, trọng lực và phản lực của mặt đường cùng tác dụng lên xe và cân bằng nhau.' },
    { s: 'Sau 5 s từ lúc bắt đầu chuyển động, xe đạt tốc độ 10 m/s.',
      a: true,
      why: 'Hợp lực không đổi nên xe có gia tốc không đổi. Từ nghỉ, v = 2·5 = 10 m/s.' },
  ],
})}

<h3>Phần III. Trả lời ngắn</h3>
${shortAns([
  { q: 'Trạm B. Mỗi giây có 500 kg nước chảy từ độ cao 80 m xuống tua-bin. Hiệu suất là 90 %, g = 10 m/s². Công suất điện bằng bao nhiêu kilôoát?',
    a: 360,
    tol: 0.01,
    unit: 'kW',
    why: '𝒫<sub>điện</sub> = 0,9·500·10·80 = 360 000 W = 360 kW.' },
  { q: 'Trạm C. Quạt quay 1 200 vòng/phút. Tốc độ của một điểm cách trục 0,2 m bằng bao nhiêu? Làm tròn đến một chữ số thập phân.',
    a: 25.1,
    tol: 0.2 / 25.1,
    unit: 'm/s',
    why: '1 200 vòng/phút bằng 20 vòng/s. ω = 40π rad/s, nên v = 40π·0,2 = 8π m/s ≈ 25,1 m/s.' },
  { q: 'Trạm D. Điện áp u = 200cos(100πt) V đặt vào đèn chỉ sáng khi |u| ≥ 100√3 V. Đèn sáng bao nhiêu mili giây trong một chu kì? Làm tròn đến hai chữ số thập phân.',
    a: 6.67,
    tol: 0.05 / 6.67,
    unit: 'ms',
    why: 'Ngưỡng bằng (√3)/2 lần biên độ. Hai cung sáng có tổng góc 4·(π/6) = 2π/3. T = 0,02 s, nên đèn sáng T/3 ≈ 6,67 ms.' },
])}

${teacher(`<p>Ở "Trạm A", xác định các lực tác dụng lên ô tô rồi đọc tốc kế. Ở "Trạm B", lần theo nước từ bể trên tháp qua ống trong suốt đến tua-bin và máy phát, rồi đọc màn hình kW. Ở "Trạm C", đối chiếu tốc độ quạt trên máy đo và quan sát đèn chớp. Ở "Trạm D", chỉ hai cung |u| ≥ 100√3 V rồi đổi thời gian sáng sang mili giây.</p>`)}
`;
