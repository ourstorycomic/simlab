import React from "react";

export default function StarterIllustration({kind="precipitate"}:{kind?:string}) {
  const color=kind==="color"?"#65509e":kind==="metal"?"#3f9ac3":"#7eb5c4";
  return <svg viewBox="0 0 220 126" fill="none" aria-hidden="true" className="starter-illustration">
    <path d="M20 111H201" stroke="#c3d3d9"/>
    <ellipse cx="113" cy="110" rx="65" ry="5" fill="#dfe8eb"/>
    <path d="M73 26H153L147 100Q146 109 137 109H88Q79 109 78 100Z" fill="#f7fbfc" stroke="#809da9" strokeWidth="2"/>
    <path d="M78 65Q113 60 150 65L147 101Q146 107 137 107H88Q81 107 80 100Z" fill={color} opacity=".65"/>
    <path d="M86 32L90 95" stroke="white" strokeWidth="4"/>
    <path d="M129 43H145M132 54H144M133 77H143M134 88H142" stroke="#809da9"/>
    {kind==="precipitate"?<><path d="M81 93Q113 86 147 93L146 102Q144 107 137 107H88Q82 107 81 102Z" fill="#f5f7f2"/><circle cx="103" cy="83" r="2" fill="white"/><circle cx="120" cy="90" r="2" fill="white"/></>:kind==="metal"?<><path d="M101 15L119 97" stroke="#687c87" strokeWidth="7"/><path d="M112 67L119 97" stroke="#b26f44" strokeWidth="8"/></>:<><path d="M108 43Q109 36 113 33Q117 37 117 43Q117 49 113 49Q109 49 108 43Z" fill={color}/><circle cx="108" cy="79" r="10" fill={color} opacity=".65"/></>}
    <rect x="153" y="9" width="40" height="24" rx="4" fill="white" stroke="#c9d7dd"/>
    <path d="M164 21L170 26L183 15" stroke="#23725e" strokeWidth="2"/>
    <path d="M155 29L146 37" stroke="#c9d7dd"/>
  </svg>;
}
