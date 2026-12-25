// Pictures for someone who cannot read: one for her name, one for every command, and a few signs.
window.PICS=(()=>{
  const P="#ff9db0",D="#e8708a",K="#4a1a2c",N="#ff7e98",W="#fff",svg=(b,extra="")=>`<svg viewBox="-4 -4 108 108" aria-hidden="true" ${extra}>${b}</svg>`;
  const line=`fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  // Her face from the front. `m` is the mouth, `e` the eyes.
  const face=({m="smile",e="open",ears=0,s=1,x=50,y=53,extra=""}={})=>{
    const eye=(cx,k)=>k==="shut"?`<path d="M${cx-6} 43q6 6 12 0" ${line} stroke="${K}" stroke-width="3.6"/>`:k==="in"?`<circle cx="${cx}" cy="42" r="7.5" fill="${W}"/><circle cx="${cx+(cx<50?3.4:-3.4)}" cy="43" r="4" fill="${K}"/>`:`<ellipse cx="${cx}" cy="42" rx="5.4" ry="6.6" fill="${K}"/><circle cx="${cx-1.7}" cy="39.4" r="2" fill="${W}"/>`;
    const mouth={smile:`<path d="M37 70q13 11 26 0" ${line} stroke="${K}" stroke-width="3.6"/>`,open:`<path d="M36 69h28q-2 17-14 17t-14-17z" fill="#7a1f35"/><path d="M42 81q8-7 16 0-4 5-8 5t-8-5z" fill="${N}"/>`,
      tongue:`<path d="M36 69q14 7 28 0" ${line} stroke="${K}" stroke-width="3.6"/><path d="M43 71v12q0 9 7.5 9t7.5-9v-12z" fill="#ff5f7e" stroke="${K}" stroke-width="2.5"/><path d="M50.5 73v9" stroke="${K}" stroke-width="2" ${line}/>`,none:""}[m];
    return `<g transform="translate(${x} ${y}) scale(${s}) translate(-50 -53)"><g ${ears?`transform="translate(0 ${-ears})"`:""}><path d="M20 34Q10 8 17 5q14 3 25 18z" fill="${P}" stroke="${D}" stroke-width="2.5"/><path d="M80 34Q90 8 83 5q-14 3-25 18z" fill="${P}" stroke="${D}" stroke-width="2.5"/><path d="M22 29Q17 14 20 12q8 3 14 12z" fill="${D}"/><path d="M78 29Q83 14 80 12q-8 3-14 12z" fill="${D}"/></g>
    <ellipse cx="50" cy="55" rx="39" ry="35" fill="${P}" stroke="${D}" stroke-width="2.5"/><circle cx="21" cy="62" r="7" fill="${N}" opacity=".7"/><circle cx="79" cy="62" r="7" fill="${N}" opacity=".7"/>${Array.isArray(e)?eye(34,e[0])+eye(66,e[1]):eye(34,e)+eye(66,e)}
    ${mouth}<ellipse cx="50" cy="57" rx="14.5" ry="10.5" fill="${N}" stroke="${D}" stroke-width="2.5"/><ellipse cx="45" cy="57" rx="2.6" ry="4" fill="${K}"/><ellipse cx="55" cy="57" rx="2.6" ry="4" fill="${K}"/>${extra}</g>`};
  // All of her from the side, nose to the right. `legs` are the four angles.
  const side=({legs=[0,0,0,0],t="",mouth="M80 48q-3 4-7 2"}={})=>`<g transform="${t}">${legs.map((a,i)=>{const x=[34,44,60,69][i];return`<g transform="rotate(${a} ${x} 62)"><rect x="${x-5}" y="60" width="10" height="21" rx="4.5" fill="${i%2?P:D}"/><rect x="${x-5}" y="76" width="10" height="6" rx="2.5" fill="${K}"/></g>`}).join("")}
    <path d="M22 50q-9-1-8-8t7-4 2 7-9 1" ${line} stroke="${D}" stroke-width="3.5"/><ellipse cx="48" cy="54" rx="29" ry="20" fill="${P}" stroke="${D}" stroke-width="2.5"/><circle cx="72" cy="41" r="17" fill="${P}" stroke="${D}" stroke-width="2.5"/>
    <path d="M62 28q-4-15 1-17 9 4 11 14z" fill="${P}" stroke="${D}" stroke-width="2.5"/><path d="M76 25q3-13 8-13 4 7 0 17z" fill="${P}" stroke="${D}" stroke-width="2.5"/><ellipse cx="89" cy="43" rx="5" ry="7.5" fill="${N}" stroke="${D}" stroke-width="2.5"/><circle cx="90" cy="43" r="1.6" fill="${K}"/><ellipse cx="77" cy="36" rx="3" ry="3.8" fill="${K}"/><path d="${mouth}" ${line} stroke="${K}" stroke-width="2.6"/><circle cx="68" cy="47" r="4" fill="${N}" opacity=".7"/></g>`;
  const note=(x,y,s,c="#7b4bd6")=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="14" rx="5" ry="4" fill="${c}"/><ellipse cx="13" cy="11" rx="5" ry="4" fill="${c}"/><path d="M4 14V-2l13-3v16" ${line} stroke="${c}" stroke-width="3.4"/></g>`;
  const ground=`<path d="M8 92q42-7 84 0" ${line} stroke="#5fae57" stroke-width="5"/>`;
  const earShape=`<path d="M34 62c-9-9-14-20-12-31C24 17 35 8 49 8c17 0 29 12 29 28 0 11-6 18-13 24-6 5-6 9-7 16-1 9-7 15-15 15-8 0-13-5-15-12" fill="#ffd9c7" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 38c0-9 6-15 14-15 9 0 14 6 14 14 0 7-5 10-9 14-4 3-3 8-5 12" ${line} stroke="${K}" stroke-width="5"/>`;
  const star=(c="#ffc93d",o="#e09a00")=>`<path d="M50 8l12.5 26 28.5 4-20.7 20 5 28.400L50 73 24.7 86.400l5-28.400L9 38l28.5-4z" fill="${c}" stroke="${o}" stroke-width="5" stroke-linejoin="round"/>`;
  return{
    name:svg(face()+`<path d="M22 88q28 12 56 0" ${line} stroke="#d3204f" stroke-width="7"/><circle cx="50" cy="93" r="6.5" fill="#ffc247" stroke="#c98a10" stroke-width="2"/>`),
    // The order of the words in the core: 2 dance, 3 come, 4 jump, 5 somersault, 6 funny face, 7 eat.
    dance:svg(note(6,16,1.05)+note(74,70,.9,"#ff8a1f")+side({t:"translate(2 4) rotate(-38 48 56)",legs:[-28,22,-40,34]})),
    come:svg(ground+`<g fill="#b98a5e"><ellipse cx="10" cy="86" rx="4.5" ry="3"/><ellipse cx="22" cy="90" rx="4.5" ry="3"/></g>`+side({t:"translate(6 5)",legs:[26,-24,-26,26]})+`<path d="M4 40h10M2 52h12M5 64h9" ${line} stroke="#8bb8d8" stroke-width="4"/>`),
    jump:svg(ground+`<ellipse cx="50" cy="90" rx="24" ry="4" fill="#000" opacity=".22"/><path d="M24 84V70M50 86V72M76 84V70" ${line} stroke="#2f8fe0" stroke-width="5"/>`+side({t:"translate(8 -7) scale(.86) rotate(-10 48 54)",legs:[38,24,-28,-44]})),
    flip:svg(`<path d="M16 66A38 38 0 1 1 72 84" ${line} stroke="#2f8fe0" stroke-width="6.5"/><path d="M85 74L69 86l17 9z" fill="#2f8fe0" stroke="#2f8fe0" stroke-width="3" stroke-linejoin="round"/>`+side({t:"translate(13 13) scale(.7) rotate(180 50 50)",legs:[24,10,-10,-24]})),
    face:svg(face({m:"tongue",e:["shut","in"]})),
    eat:svg(face({m:"open",e:"open",y:46,s:.86})+`<path d="M71 60c-12-7-23 2-21 14 2 11 11 20 18 17 7 3 16-6 18-17 2-12-6-21-15-14z" fill="#e5383f" stroke="#a51d2b" stroke-width="2.5"/><path d="M71 60q0-8 5-11" ${line} stroke="#6b3f22" stroke-width="4"/><path d="M75 54q9-9 15-4-6 9-15 4z" fill="#5fae57"/><path d="M57 68q-3 6 0 12" ${line} stroke="#fff" stroke-width="3" opacity=".7"/>`),
    wake:svg(`<path d="M50 4v10M17 18l7 7M83 18l-7 7M4 50h9M96 50h-9" ${line} stroke="#ff9d1f" stroke-width="7"/><circle cx="50" cy="50" r="33" fill="#ffd23d" stroke="#ff9d1f" stroke-width="4"/>`+face({m:"open",s:.66,x:50,y:60})),
    bed:svg(`<rect x="-4" y="-4" width="108" height="108" rx="54" fill="#2b2f77"/><path d="M78 6a21 21 0 1 0 17 29A18 18 0 0 1 78 6z" fill="#ffe27a"/><circle cx="20" cy="18" r="3" fill="#fff"/><circle cx="37" cy="9" r="2" fill="#fff"/><rect x="10" y="54" width="60" height="28" rx="13" fill="#fff" stroke="#b9c0ea" stroke-width="3"/>`+face({e:"shut",m:"none",s:.6,x:42,y:52})+`<path d="M8 72q16-9 32 0t32 0 20 2v18q-42 12-84 0z" fill="#7d8bff" stroke="#5563d6" stroke-width="3" stroke-linejoin="round"/>`),
    // A hand from above, on her head.
    pat:svg(face({e:"shut",y:64,s:.86})+`<g><path d="M22 30c-6-8 2-15 9-9l10 8 26-14c9-4 15 3 11 10 7-1 10 7 4 12L63 48c-8 6-18 5-25 1z" fill="#fff" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M52 30l13-6M56 37l15-8" ${line} stroke="${K}" stroke-width="2.6"/></g><path d="M8 40q-6 10 0 20M94 42q6 9 0 18" ${line} stroke="#ff8a1f" stroke-width="5"/>`),
    // A finger on her nose.
    nose:svg(face({y:46,s:.94})+`<path d="M44 100l1-36c0-5 2-8 5.5-8s5.5 3 5.5 8v14l12 3c6 2 8 5 7 10l-2 9z" fill="#ffe3d3" stroke="${K}" stroke-width="3.5" stroke-linejoin="round"/>`),
    kiss:svg(face({e:"shut",m:"none",s:.86,x:44,y:58})+`<path d="M39 80q6-5 6 0 0 3 5 0" ${line} stroke="${K}" stroke-width="3.4"/><path d="M80 40c-14-9-17-18-11-24 5-4 10-1 11 4 1-5 6-8 11-4 6 6 3 15-11 24z" fill="#ff3d6e" stroke="#c21f55" stroke-width="3"/><path d="M84 66c-7-5-9-9-6-12 3-2 5 0 6 2 1-2 3-4 6-2 3 3 1 7-6 12z" fill="#ff3d6e"/>`),
    glove:svg(`<path d="M30 58L14 45c-7-6 2-16 9-10l11 9V16c0-9 12-9 12 0v-4c0-9 12-9 12 0v5c0-8 12-8 12 1v8c1-7 12-6 12 2v30c0 14-8 22-20 22H48c-9 0-13-10-18-22z" fill="#fff" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M46 18v22M58 18v22M70 24v17" ${line} stroke="${K}" stroke-width="3"/><rect x="38" y="80" width="40" height="13" rx="6" fill="#d3204f" stroke="${K}" stroke-width="3.5"/>`),
    gear:svg(`<path d="M42 6h16l3 13 9 4 12-7 11 11-7 12 4 9 13 3v16l-13 3-4 9 7 12-11 11-12-7-9 4-3 13H42l-3-13-9-4-12 7L7 91l7-12-4-9-13-3V51l13-3 4-9-7-12 11-11 12 7 9-4z" transform="translate(6 3) scale(.88)" fill="currentColor"/><circle cx="50" cy="55" r="14" fill="var(--hole,#fff)"/>`),
    ear:svg(earShape),
    // Hooves over her ears: she cannot hear now.
    busy:svg(face({e:"shut",m:"smile",s:.9,y:50})+`<g fill="${P}" stroke="${D}" stroke-width="2.5"><path d="M2 88q-2-30 14-50 13-2 14 10-12 14-10 42z"/><path d="M98 88q2-30-14-50-13-2-14 10 12 14 10 42z"/></g><path d="M14 44q3-7 9-7M86 44q-3-7-9-7" ${line} stroke="${K}" stroke-width="7"/>`),
    sleep:svg(`<path d="M80 6a20 20 0 1 0 14 30A17 17 0 0 1 80 6z" fill="#ffd85e"/>`+face({e:"shut",m:"none",s:.78,x:42,y:60})),
    tap:svg(`<path d="M40 52V20q0-8 7-8t7 8v26l19 5q9 3 8 12l-4 20q-2 9-11 9H50q-7 0-11-6L23 63q-3-6 2-9t9 1z" fill="#ffe3d3" stroke="${K}" stroke-width="5" stroke-linejoin="round"/><path d="M28 18q2-14 19-14t19 14" ${line} stroke="#ff8a1f" stroke-width="5"/>`),
    mic:svg(`<rect x="35" y="8" width="30" height="50" rx="15" fill="currentColor"/><path d="M22 44v3a28 28 0 0 0 56 0v-3M50 75v16M34 92h32" ${line} stroke="currentColor" stroke-width="8"/>`),
    // A mouth with waves: now you speak.
    speak:svg(`<path d="M8 50q9-19 21-13 4 2 6 0 12-6 21 13-10 22-24 22T8 50z" fill="#e5486b" stroke="${K}" stroke-width="4" stroke-linejoin="round"/><path d="M15 50q17-9 34 0-8 12-17 12t-17-12z" fill="#5c1226"/><path d="M67 36q8 14 0 28M78 27q14 23 0 46M89 18q19 32 0 64" ${line} stroke="currentColor" stroke-width="6"/>`),
    good:svg(`<path d="M12 47h16v42H12z" fill="#2f8fe0"/><path d="M33 50l17-20q3-5 2-14-1-9 7-9 10 0 11 14 0 9-3 17h18q11 1 9 12l-6 30q-2 10-13 10H45q-7 0-12-4z" fill="#ffe3d3" stroke="${K}" stroke-width="5" stroke-linejoin="round"/>`),
    again:svg(`<path d="M80 34A36 36 0 1 0 86 58" ${line} stroke="currentColor" stroke-width="10"/><path d="M88 12v27H61z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/>`),
    play:svg(`<path d="M10 38h16l22-20v64L26 62H10z" fill="currentColor" stroke="currentColor" stroke-width="5" stroke-linejoin="round"/><path d="M62 34q9 16 0 32M75 23q18 27 0 54" ${line} stroke="currentColor" stroke-width="8"/>`),
    home:svg(`<path d="M44 20L16 50l28 30M18 50h66" ${line} stroke="currentColor" stroke-width="11"/>`),
    star:svg(star()),hollow:svg(star("none","currentColor"),'style="opacity:.35"'),
    adult:svg(`<circle cx="50" cy="26" r="18" fill="currentColor"/><path d="M16 94q0-44 34-44t34 44z" fill="currentColor"/>`),
    child:svg(`<circle cx="50" cy="48" r="17" fill="currentColor"/><path d="M46 31q-2-12 9-11" ${line} stroke="currentColor" stroke-width="5"/><path d="M26 95q0-28 24-28t24 28z" fill="currentColor"/>`),
  };
})();
