// Pictures for someone who cannot read: one for her name, one for every command, and a few signs.
window.PICS=(()=>{
  const K="#4a1a2c",svg=(b,extra="")=>`<svg viewBox="-4 -4 108 108" aria-hidden="true" ${extra}>${b}</svg>`;
  const line=`fill="none" stroke-linecap="round" stroke-linejoin="round"`;
  const note=(x,y,s,c="#7b4bd6")=>`<g transform="translate(${x} ${y}) scale(${s})"><ellipse cx="0" cy="14" rx="5" ry="4" fill="${c}"/><ellipse cx="13" cy="11" rx="5" ry="4" fill="${c}"/><path d="M4 14V-2l13-3v16" ${line} stroke="${c}" stroke-width="3.4"/></g>`;
  const ground=`<path d="M8 92q42-7 84 0" ${line} stroke="#5fae57" stroke-width="5"/>`;
  const earShape=`<path d="M34 62c-9-9-14-20-12-31C24 17 35 8 49 8c17 0 29 12 29 28 0 11-6 18-13 24-6 5-6 9-7 16-1 9-7 15-15 15-8 0-13-5-15-12" fill="#ffd9c7" stroke="${K}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M36 38c0-9 6-15 14-15 9 0 14 6 14 14 0 7-5 10-9 14-4 3-3 8-5 12" ${line} stroke="${K}" stroke-width="5"/>`;
  const star=(c="#ffc93d",o="#e09a00")=>`<path d="M50 8l12.5 26 28.5 4-20.7 20 5 28.400L50 73 24.7 86.400l5-28.400L9 38l28.5-4z" fill="${c}" stroke="${o}" stroke-width="5" stroke-linejoin="round"/>`;
  // Dendi herself, photographed by tools/pics3d.mjs. The signs around her are drawn here.
  const her=(k,x=0,y=0,s=100)=>`<image href="pics/${k}.webp" x="${x}" y="${y}" width="${s}" height="${s}"/>`,heart=(x,y,s)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 24C-14 15-17 6-11 0-6-4-1-1 0 4 1-1 6-4 11 0 17 6 14 15 0 24z" fill="#ff3d6e" stroke="#fff" stroke-width="3"/>`;
  return{
    name:svg(her("name",-2,-2,104)),
    // The order of the words in the core: 2 dance, 3 come, 4 jump, 5 somersault, 6 funny face, 7 eat.
    dance:svg(her("dance",6,6,92)+note(2,14,1.15)+note(80,4,1,"#ff8a1f")+note(-1,66,.85,"#e5486b")),
    come:svg(ground+`<path d="M88 40h12M86 54h15M88 68h12" ${line} stroke="#fff" stroke-width="5"/>`+her("come",-4,2,92)),
    jump:svg(ground+`<ellipse cx="50" cy="91" rx="24" ry="4" fill="#000" opacity=".22"/><path d="M22 86V70M50 88V76M78 86V70" ${line} stroke="#2f8fe0" stroke-width="6"/>`+her("jump",11,-5,78)),
    flip:svg(`<path d="M9 70A44 44 0 1 1 84 78" ${line} stroke="#fff" stroke-width="13"/><path d="M9 70A44 44 0 1 1 84 78" ${line} stroke="#2f8fe0" stroke-width="7"/><path d="M97 68L74 74l15 17z" fill="#2f8fe0" stroke="#2f8fe0" stroke-width="3" stroke-linejoin="round"/>`+her("flip",15,17,70)),
    face:svg(her("face",-2,-2,104)),
    eat:svg(her("eat",-2,-2,104)),
    wake:svg(`<path d="M50 4v10M17 18l7 7M83 18l-7 7M4 50h9M96 50h-9" ${line} stroke="#ff9d1f" stroke-width="7"/><circle cx="50" cy="50" r="33" fill="#ffd23d" stroke="#ff9d1f" stroke-width="4"/>`+her("wake",18,20,64)),
    bed:svg(`<rect x="-4" y="-4" width="108" height="108" rx="54" fill="#2b2f77"/><path d="M78 6a21 21 0 1 0 17 29A18 18 0 0 1 78 6z" fill="#ffe27a"/><circle cx="20" cy="18" r="3" fill="#fff"/><circle cx="37" cy="9" r="2" fill="#fff"/><rect x="10" y="54" width="60" height="28" rx="13" fill="#fff" stroke="#b9c0ea" stroke-width="3"/>`+her("bed",7,14,68)+`<path d="M8 72q16-9 32 0t32 0 20 2v18q-42 12-84 0z" fill="#7d8bff" stroke="#5563d6" stroke-width="3" stroke-linejoin="round"/>`),
    // A hand from above, on her head.
    pat:svg(her("pat",-2,-2,104)+`<path d="M12 36q-6 9 0 18M88 34q7 9 0 18" ${line} stroke="#ff8a1f" stroke-width="5"/>`),
    // A finger on her nose.
    nose:svg(her("nose",-2,-2,104)),
    kiss:svg(her("kiss",-4,2,98)+heart(84,8,.95)+heart(94,40,.6)),
    glove:svg(`<path d="M30 58L14 45c-7-6 2-16 9-10l11 9V16c0-9 12-9 12 0v-4c0-9 12-9 12 0v5c0-8 12-8 12 1v8c1-7 12-6 12 2v30c0 14-8 22-20 22H48c-9 0-13-10-18-22z" fill="#fff" stroke="${K}" stroke-width="4.5" stroke-linejoin="round"/><path d="M46 18v22M58 18v22M70 24v17" ${line} stroke="${K}" stroke-width="3"/><rect x="38" y="80" width="40" height="13" rx="6" fill="#d3204f" stroke="${K}" stroke-width="3.5"/>`),
    gear:svg(`<path d="M42 6h16l3 13 9 4 12-7 11 11-7 12 4 9 13 3v16l-13 3-4 9 7 12-11 11-12-7-9 4-3 13H42l-3-13-9-4-12 7L7 91l7-12-4-9-13-3V51l13-3 4-9-7-12 11-11 12 7 9-4z" transform="translate(6 3) scale(.88)" fill="currentColor"/><circle cx="50" cy="55" r="14" fill="var(--hole,#fff)"/>`),
    // Music on, and music asleep: the same notes, grey and crossed.
    notes:svg(`<path d="M34 74V26l44-10v48" ${line} stroke="${K}" stroke-width="7"/><path d="M34 40l44-10" ${line} stroke="${K}" stroke-width="7"/><ellipse cx="24" cy="76" rx="13" ry="10" fill="#7a5bff" stroke="${K}" stroke-width="4"/><ellipse cx="68" cy="66" rx="13" ry="10" fill="#ff8a1f" stroke="${K}" stroke-width="4"/>`),
    hush:svg(`<g opacity=".4"><path d="M34 74V26l44-10v48" ${line} stroke="${K}" stroke-width="7"/><path d="M34 40l44-10" ${line} stroke="${K}" stroke-width="7"/><ellipse cx="24" cy="76" rx="13" ry="10" fill="#999" stroke="${K}" stroke-width="4"/><ellipse cx="68" cy="66" rx="13" ry="10" fill="#999" stroke="${K}" stroke-width="4"/></g><path d="M14 12l72 76" ${line} stroke="${K}" stroke-width="9"/>`),
    ear:svg(earShape),
    // She cannot hear now: the ear, grey and crossed, as with the music.
    busy:svg(`<g opacity=".45">${earShape}</g><path d="M14 12l72 76" ${line} stroke="${K}" stroke-width="9"/>`),
    sleep:svg(`<path d="M80 6a20 20 0 1 0 14 30A17 17 0 0 1 80 6z" fill="#ffd85e"/>`+her("sleep",-4,20,82)),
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
