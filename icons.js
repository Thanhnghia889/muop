'use strict';

// Vẽ ở khung 48 × 48. Các lớp màu đặc không cần ID khi cùng một biểu tượng xuất hiện nhiều lần.
const art=(()=>{
  const ink='#211630', Au='#ffcc4e', honey='#f58a22', glow='#fff3a2', white='#fffdf1', jade='#23dfd1', mint='#affff1';
  const fill=(d,c,edge='none',w=1.5)=>'<path d="'+d+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const draw=(d,c)=>fill(d,c,ink,2.15);
  const line=(d,c=ink,w=1.7)=>fill(d,'none',c,w);
  const dot=(x,y,r,c,edge='none',w=1.5)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'" stroke="'+edge+'" stroke-width="'+w+'"/>';
  const group=(v,m)=>'<g transform="'+m+'">'+v+'</g>';
  const pair=v=>v+group(v,'translate(48 0) scale(-1 1)');
  const star=(x,y,r,c=glow)=>group(fill('M0 -1 Q.08 -.12 .88 0Q.08 .12 0 1Q-.08 .12 -.88 0Q-.08 -.12 0 -1',c),'translate('+x+' '+y+') scale('+r+')');
  const jewel=(x,y,r,c=jade,light=mint)=>group(
    fill('M0 -6 5 0 0 6 -5 0Z',c,ink,1.3)+fill('M0 -5 -4 0 0 2 3 -1Z',light)+fill('M0 2 4 0 0 5Z','#17254c')+dot(-.7,-2,1.1,white),
    'translate('+x+' '+y+') scale('+r+')');
  const paw=draw('M9 35Q8 31 14 27Q18 24 21 20Q25 17 29 22L34 27Q41 32 38 38Q36 43 29 41L24 40 17 42Q9 42 9 35Z',Au)+
    fill('M12 37Q16 41 21 37Q24 35 30 38Q35 39 37 35Q37 42 28 39L24 38 15 41Z',honey)+
    pair(group(draw('M5 23C-1 13 7 10 11 17C16 25 9 30 5 23Z',Au)+dot(6,17,1.3,white),'translate(0 1)')+
      draw('M13 12C12 3 19 2 21 9C24 18 15 21 13 12Z',Au)+dot(16,8,1.6,white))+
    line('M14 33Q14 30 19 28',glow,2.8);
  const eye=dot(16,25,3.9,ink)+dot(15,24,1.5,white)+dot(17,27,.65,Au);
  const smile=fill('M21 29Q24 27 27 29L24 32Z',ink)+line('M18 31Q21 35 24 31Q27 35 30 31',ink,1.6);
  const blade=draw('M13 30Q28 20 44 2Q41 25 19 37Z',jade)+
    fill('M15 30Q29 21 42 6Q37 19 18 35Z','#228bc8')+
    fill('M27 22 42 6Q39 21 20 35Q36 19 38 13Z',mint)+line('M16 30Q30 20 40 8',white,1.4)+
    draw('M4 39 13 29 20 35 9 45 3 45Z','#423579')+fill('M6 39 13 33 15 35 8 42Z','#b3684c')+
    draw('M4 25 14 26 18 30 22 30 23 34 23 43 17 38 15 33 9 31Z',Au)+
    fill('M5 26 14 27 18 31 21 31 21 35 15 30 10 30Z',glow)+fill('M19 34 22 33 22 40Z',honey)+
    jewel(16,32,.95)+dot(6,42,3.4,Au,ink)+dot(5,41,1.2,glow)+star(28,12,5,white)+star(38,26,4,mint);
  const stamp=pair(line('M11 11 8 16M6 22V27M9 34 13 38M17 41 21 42','#cba7ff',1.6));
  const vest=(base,lit,deep,crest)=>draw('M6 12 15 5 24 9 33 5 42 12 45 23 37 26 37 38 24 45 11 38 11 26 3 23Z',deep)+
    pair(fill('M11 21 18 14 24 18 24 32 12 27Z',base)+
      fill('M13 23 20 19 23 21 17 24Z',lit)+
      draw('M2 19 5 10 15 5 18 13 13 23Z',base)+
      fill('M5 14 6 11 14 7 16 10Z',lit)+
      fill('M3 18 15 19 13 22 3 20Z',Au)+
      fill('M12 30 24 35 24 42 12 36Z',base)+
      line('M13 31 24 36',lit,1.3)+
      line('M12 36 24 42',Au,2.3))+
    draw('M15 4 24 7 33 4 35 10 24 23 13 10Z',Au)+
    fill('M17 7 24 9 31 7 24 15Z',deep)+
    fill('M15 8 23 17 32 7 31 11 24 20Z',glow)+
    draw('M10 25 24 29 38 25 38 30 24 35 10 30Z',Au)+
    fill('M11 27 24 30 24 33 11 29Z',glow)+crest;
  const lotus=pair(draw('M23 40Q5 40 2 22Q10 22 17 27Q12 20 15 13Q23 22 25 31Z','#e43966')+
    fill('M5 24Q14 27 22 37Q9 37 5 24','#ff9b88')+
    fill('M8 28 20 36 13 34Z',glow))+
    draw('M24 38Q11 26 24 9Q37 26 24 38Z','#ff5a61')+
    fill('M24 35Q19 27 24 17Q29 27 24 35Z',Au)+star(24,31,6,white);
  return {
    book:draw('M6 11Q15 8 24 13Q33 8 42 11L45 39Q35 36 24 42Q14 36 3 39Z','#227b79')+
      draw('M5 6Q14 3 24 9Q34 3 43 6L42 34Q32 32 24 37Q15 32 6 34Z','#fff3c5')+
      line('M24 10V36M11 13L19 15M11 19L19 21M11 25L17 26','#a06540',2)+
      draw('M30 6L36 5V23L33 20L30 24Z','#e45834'),
    menu:draw('M4 11Q4 6 10 6H38Q44 6 44 12V31Q44 37 38 37H26L17 44V37H10Q4 37 4 31Z','#ffe4a2')+
      fill('M8 12Q8 9 12 9H36Q40 9 40 13V27L8 21Z','#fff4d5')+
      dot(14,22,3,ink)+dot(24,22,3,ink)+dot(34,22,3,ink),
    target:dot(24,24,20,'#ef6144',ink,2)+dot(24,24,15,'#fff1c2',ink,1.4)+dot(24,24,9,'#ef6144',ink,1.4)+dot(24,24,4,Au,ink,1.1)+line('M24 24L42 5M34 7L34 14L43 14',ink,3),
    gold:dot(24,26,20,honey,ink,2.4)+dot(24,22,19,Au,ink,1.9)+dot(24,22,14,'#f49325','#b7591e',1.3)+
      line('M8 20Q11 6 25 6',glow,2.6)+fill('M24 10 34 22 24 34 14 22Z',Au)+
      fill('M24 10 24 23 14 22Z',white)+fill('M24 22 34 22 24 34Z',glow)+star(37,10,5,white),
    gem:draw('M2 18 12 6H36L46 18 24 44Z','#218aed')+fill('M4 18 13 7H35L44 18Z','#58edff')+
      fill('M4 18 16 18 24 42Z','#5fc7ff')+fill('M32 18H44L24 42Z','#2653bc')+
      fill('M24 7 32 18 24 42 16 18Z','#00caff')+fill('M13 7 24 7 16 18Z',white)+
      line('M4 18H44M16 18 24 7 32 18 24 41',mint,1.5)+star(33,12,6,white),
    ruby:draw('M24 2 41 12 44 29 24 46 5 31 7 13Z','#e51c55')+
      fill('M8 13 24 3 40 13 34 17 15 17Z','#ff7491')+
      fill('M8 13 16 17 13 28 6 30Z','#ffabb6')+
      fill('M24 44 34 27 42 29Z','#920b50')+fill('M24 10 34 17 34 27 24 36 14 27 15 17Z','#ff314d')+
      fill('M24 10 15 17 14 27 25 21Z','#ff9eae')+star(17,14,6,white),
    hero:draw('M5 23 4 4Q12 5 17 11Q24 8 31 11Q36 5 44 4L43 23Q50 35 35 41Q24 46 13 41Q-2 35 5 23Z','#ff9c29')+
      pair(fill('M7 8 8 18 14 13Z','#ff7875')+fill('M9 14 9 10 12 13Z','#ffc5b8')+
        fill('M5 23 11 24 6 27 10 28 5 30Z','#c75a23'))+
      fill('M16 12 20 12 20 17ZM22 11H26L24 19ZM28 12H32L28 17Z','#b54b21')+
      fill('M6 32Q17 24 24 27Q31 24 42 32Q41 40 24 42Q7 40 6 32Z','#fff2ce')+
      pair(eye+line('M3 29 10 30M3 36 10 34',ink,1.6)+dot(11,29,1.8,'#ff9274'))+smile,
    blade,
    hammer:draw('M4 38 24 17 31 23 10 45 4 45Z','#784242')+fill('M7 38 22 22 24 24 10 40Z','#b76336')+
      line('m10 34 5 5m-1-9 5 5m-1-9 5 5',Au,2.3)+draw('M2 39 6 36 13 42 9 46Z',Au)+
      draw('M8 13 17 3 26 3 44 21 45 29 34 40 25 38 9 22Z','#53355a')+
      fill('M11 14 18 5 25 5 41 21 30 24Z','#b0755c')+
      draw('M9 14 17 4 22 4 13 16 14 25 9 21Z',Au)+
      draw('M24 36 26 29 37 18 43 21 44 29 34 39Z',honey)+
      fill('M27 30 37 20 41 22 31 33Z',glow)+fill('M31 33 41 23 42 29 34 37Z','#974441')+
      draw('M13 17 25 6 37 18 25 30Z',Au)+jewel(25,18,1.7,'#fa5a25','#ffb636')+star(26,14,4,white)+star(38,6,4.5),
    staff:draw('M3 42 24 15 31 21 7 46Z','#714893')+fill('M5 43 24 18 26 21 8 44Z',Au)+
      draw('M17 28Q10 22 14 12L19 18 24 19 29 25 34 28 42 29Q36 37 23 31L19 35 13 30Z',Au)+
      fill('M15 15Q14 25 20 26L34 33 40 30 29 29 22 24Z',glow)+
      draw('M31 2 35 8 44 7 41 16 44 21 36 23 31 29 27 22 19 19 23 13 22 6 28 8Z','#b871ff')+
      fill('M31 3 35 10 43 8 35 15 23 7 28 9Z','#f2beff')+
      fill('M33 15 42 20 36 21 31 27Z','#7428cb')+
      star(31,15,8,white)+jewel(19,29,.82,'#b175ff','#f5b5ff')+dot(6,42,2.9,Au,ink)+star(10,6,4.6),
    armor:vest('#2397a1','#6efde9','#1c3954',jewel(24,28,1.15)),
    chain:vest('#cb4c53','#ffa98b','#571e46',pair(draw('M11 20Q8 8 2 5L3 14 6 15 3 17 7 23Z',Au))+
      jewel(24,28,1.18,'#ff4778','#ffd0aa')),
    crown:vest('#13846a','#71ffd2','#103b45',pair(draw('M15 20Q13 8 3 2L6 11 2 10Q3 19 15 20Z',Au)+
      fill('M4 13 12 18 6 16Z',glow)+line('M14 29 19 24 21 27',Au,1.5))+
      draw('M15 22 20 23 24 17 28 23 33 22 30 32 24 37 18 32Z',Au)+jewel(24,27,1.16,'#058e65','#73ffbd')+star(24,11,4,white)),
    fox:draw('M6 24Q1 17 3 3Q14 5 18 14Q24 12 30 14Q34 5 45 3Q47 17 42 24L46 27 42 31 45 32 24 45 3 32 6 31 2 27Z','#ff8c29')+
      pair(fill('M6 8Q11 11 14 17L8 21Z','#9b3651')+fill('M8 13 11 18 8 19Z','#ffb094')+
        fill('M6 28Q15 27 24 37L24 43 8 33 11 32Z','#fff6d6')+
        line('M11 23 17 26',ink,2.5)+dot(16,26,2.1,ink)+line('M14 29 17 30','#c24620',1.6))+
      jewel(24,20,1.05,'#ef3155','#ff99aa')+fill('M20 32Q24 30 28 32L24 35Z',ink),
    owl:draw('M7 18 3 6 16 10Q24 6 32 10L45 6 41 18Q51 37 29 42L24 46 19 42Q-3 37 7 18Z','#5145a0')+
      pair(fill('M7 28Q6 12 20 16L23 28 19 38Z','#b3a7ff')+dot(15,25,7.6,Au,ink,1.8)+dot(15,25,4.6,ink)+dot(13.5,23.5,1.8,white)+
        draw('M4 11 24 19 21 24 14 18 9 18Z','#7f7ce0')+line('M9 13 20 18',glow,1.3))+
      draw('M20 31 24 27 28 31 24 38Z',Au)+jewel(24,15,.86)+star(37,35,4.4),
    pet:paw,paw,
    chest:draw('M3 22Q3 9 11 8L33 5Q43 4 45 16V39L35 44 3 40Z','#984333')+
      fill('M5 23V18Q6 10 12 10L31 8 34 24Z','#ec4e31')+fill('M36 24 44 19V38L36 42Z','#623050')+
      fill('M7 26 32 29 32 40 7 37Z','#cd4035')+line('M11 13 28 12',glow,2)+
      draw('M3 20 35 22 45 17 45 23 35 28 3 26Z',Au)+
      fill('M4 21 34 23 34 25 4 23Z',glow)+
      draw('M7 21Q7 10 13 9L18 8Q13 12 13 21ZM29 22Q29 12 24 7L30 6Q35 8 35 22Z',Au)+
      fill('M6 27 11 27V37L29 39V28L34 29V42L5 39Z',Au,ink)+
      draw('M12 25 20 18 28 26 20 35Z',Au)+jewel(20,26,1.04)+star(39,8,6,white),
    shop:draw('M6 12H42V43H6Z','#86422c')+fill('M10 19H38V39H10Z','#fff1b0')+
      draw('M12 42V25H22V42Z','#ab4940')+dot(19,34,1.3,Au)+
      draw('M25 25H36V35H25Z','#41b7d6')+fill('M26 26H33L26 32Z',mint)+draw('M23 34H40V38H23Z',Au)+
      draw('M3 14Q7 14 10 6H38Q41 14 45 14V20Q43 24 37 21Q32 26 27 21Q23 25 19 21Q13 26 10 21Q5 24 3 20Z','#f14d40')+
      fill('M18 7 15 17Q15 22 11 21L9 16 13 7ZM35 7 39 16Q39 23 33 21L31 17 30 7Z','#fff5cc')+
      draw('M7 8 9 4H39L41 8Z',Au)+line('M5 15H43','#8c3035',1.4)+
      dot(24,14,7.3,Au,ink)+dot(24,14,6.1,'#623354')+group(paw,'translate(17.5 7.5) scale(.27)'),
    bag:draw('M15 15V9Q15 3 24 3T33 9V15H28V10Q28 7 24 7T20 10V15Z',Au)+
      draw('M6 23 4 38 12 41 16 22ZM42 23 44 38 36 41 32 22Z',honey)+
      draw('M9 18Q9 10 19 10H29Q39 10 39 18V39Q39 44 34 44H14Q9 44 9 39Z','#925538')+
      fill('M11 30 37 30 37 38Q37 41 33 41H15Q11 41 11 38Z','#bd7143')+
      pair(fill('M13 26H17V42H13Z',Au,ink,1.3))+
      draw('M7 16Q7 10 16 10H32Q41 10 41 16V24L24 32 7 24Z','#097980')+
      fill('M9 17Q9 11 16 11H32Q38 11 39 16L14 24 9 22Z','#25bcaa')+
      line('M9 22 24 29 39 22',Au,2.6)+dot(24,26,7.6,Au,ink)+dot(24,26,6.35,'#45254c')+
      group(paw,'translate(17 19) scale(.29)')+line('M8 38 11 26','#dd4033',2.2)+star(37,12,4),
    skin:draw('M17 5Q24 8 31 5L42 10 46 28 36 33 33 24 37 42Q24 46 11 42L15 24 12 33 2 28 6 10Z','#6243a0')+
      pair(fill('M7 11 16 7 12 27 4 25Z','#a966ea')+fill('M5 24 12 27 11 31 4 28Z',Au)+
        fill('M13 40 17 27 24 29 24 43Z','#8c6ae8')+star(10,17,3.7,white)+star(17,36,3.2))+
      draw('M16 4 24 7 32 4 35 9 22 26 14 23 20 18 13 9Z','#ffe5a5')+
      fill('M18 7 24 9 30 7 24 15Z','#382663')+line('M21 20 32 7','#ae625a',1.5)+
      draw('M14 22H34L35 29H13Z','#fb536b')+line('M14 26H34',Au,1.7)+jewel(24,26,1.1)+
      line('M12 41Q24 45 36 41',Au,2.3),
    guard:dot(24,24,20,'#ed7b21',ink,2)+dot(24,24,17,'#8a382e',glow,2)+
      draw('M7 12Q18 10 24 4Q30 10 41 12Q40 35 24 44Q8 35 7 12Z',Au)+
      fill('M12 15 24 9 36 15Q35 32 24 38Q13 32 12 15Z','#f97924',ink)+
      fill('M24 10 35 16 24 35Z','#a94224')+fill('M13 16 24 10 16 26Z','#fff3a1')+
      jewel(24,23,1.27,'#ffa022',glow)+star(24,22,5,white)+star(40,8,5,white),
    swordmoon:draw('M45 5Q35 34 4 34Q27 53 43 24Q47 15 45 5Z',jade)+
      fill('M44 10Q37 36 8 36Q32 46 44 10Z',white)+
      fill('M19 43Q37 41 43 23Q36 45 19 43Z','#53aff6')+
      group(blade,'translate(1 0) scale(.85)')+star(30,34,4.5,white),
    energy:draw('M24 3H40L29 18H42L13 46 19 28H5Z',honey)+
      fill('M25 5H36L23 21H37L17 39 23 25H9Z',Au)+fill('M25 5H32L15 23H10Z',glow)+star(27,9,4,white),
    storm:dot(24,24,19,'#5c32ac',ink,2.2)+dot(24,24,15,'#35205a','#e6b5ff',1.3)+stamp+
      draw('M28 2 10 26H22L16 45 40 17H27L36 2Z','#bc6cff')+
      fill('M29 4 14 24H25L19 39 36 19H24L33 4Z','#eeb6ff')+fill('M30 5 18 22 28 21 23 30 34 20 23 20Z',white)+
      line('M5 19 11 14 7 10 17 6M43 24 37 29 41 34 31 40','#b977ff',2.4)+star(36,9,5,white)+star(10,32,4),
    ice:pair(draw('M22 39 3 31 12 29 4 13 18 19 24 37Z','#398beb')+
      fill('M7 17 15 21 21 37 15 28Z','#83eeff')+line('M6 16 14 24',white,1.4))+
      draw('M24 2 33 18 29 34 24 44 18 34 15 18Z','#12bdea')+fill('M24 5 17 17 24 27Z',white)+
      fill('M24 5 31 18 24 27Z',mint)+fill('M24 27 31 19 28 32 24 41Z','#2977cc')+
      star(24,29,7,white)+star(39,8,5,mint)+star(11,8,3,white),
    lotus,
    fire:draw('M18 41Q-1 35 10 11L14 22Q26 13 21 2Q35 7 34 20L40 13Q51 34 30 41Z','#e53248')+
      fill('M18 36Q11 28 20 20L27 10Q29 24 34 26Q41 19 39 27Q37 37 24 41Z','#ff7f1f')+
      group(lotus,'translate(0 8) scale(1 .88)')+fill('M24 39Q18 32 26 23Q31 35 24 39Z',glow)+star(11,8,4,Au),
    power:dot(23,25,18,'#851d42',ink,2)+
      [0,8,16].map((v,i)=>group(draw('M23 5Q11 20 3 41Q15 32 23 5Z','#ff6346')+
        fill('M20 13 6 36 14 26Z','#ffe4aa'),'translate('+v+' '+(i===1?0:2)+')')).join('')+star(36,12,4,white),
    hp:draw('M24 44Q-2 30 4 14Q11 1 24 13Q37 1 44 14Q50 30 24 44Z','#ed3650')+
      fill('M6 17Q10 4 24 16Q38 4 42 16L23 30Z','#ff7980')+line('M9 17Q11 12 15 12','#ffe4ae',2.8)+
      fill('M21 16H27V22H33V28H27V34H21V28H15V22H21Z',white,'#aa274c',1.25)+star(39,7,4,white),
    focus:draw('M24 3Q22 10 34 18Q48 30 35 40Q26 47 14 41Q1 34 10 21L16 15 15 24Q24 17 24 3Z','#3756d7')+
      fill('M25 10Q26 17 35 22Q43 37 25 41Q6 37 12 23Q17 34 25 10Z','#32d7ff')+
      jewel(25,29,1.65,'#666cff',mint)+star(24,28,6,white)+star(12,10,5,mint)+star(38,12,3,white),
    haste:draw('M3 13Q20 11 31 4Q32 10 21 16Q31 15 43 9Q42 15 36 19Q50 16 46 27Q43 40 26 40Q30 35 36 33Q18 36 13 30L23 28Q7 28 6 22H16Q6 20 3 13Z','#18c3c4')+
      fill('M6 14Q22 12 28 7Q19 23 6 14ZM10 23Q27 23 39 13Q27 29 10 23Z',mint)+
      line('M19 30Q36 31 38 25Q41 20 43 25Q44 33 34 37',white,2.7)+star(14,38,5,glow),
    soul:pair(draw('M24 41Q15 38 9 30L15 31Q6 26 4 18L10 20Q4 15 2 5Q12 16 22 19L24 26Z','#e6523c')+
      fill('M7 13Q17 24 22 22L21 33Q13 28 11 24L18 26Z',Au)+line('M5 10Q12 16 18 17',glow,1.4))+
      draw('M24 45Q20 36 16 34Q26 27 19 21L15 16 22 16 25 9 31 4 29 17 27 25 32 32Z',Au)+
      fill('M24 39Q23 35 22 34Q27 29 25 22L29 33Z','#f72f47')+dot(23,18,1.1,ink)+star(15,8,4.3),
    dash:line('M3 24H9M6 19H10M6 29H10','#acf9ed',2.1)+
      [0,17].map(k=>group(draw('M3 7 26 24 3 41 10 24Z','#20bed4')+
        fill('M6 11 23 24 8 36 16 24Z',mint)+line('M9 13 22 24',white,1.7),'translate('+k+' 0)')).join(''),
    arcane:draw('M4 36Q10 12 44 5L28 16 39 14Q30 21 29 31L22 41Z','#783ae0')+
      fill('M9 30Q15 16 36 9L20 26Z','#f19bff')+
      draw('M16 17 22 25 32 24 26 33 29 43 17 39 8 45 8 35 2 29 12 26Z',Au)+
      fill('M16 20 21 28 29 26 18 32 9 40 13 29Z',glow)+star(17,32,6,white)+star(38,26,4,mint)+star(10,9,4,white),
    ward:pair(line('M10 10Q0 20 9 33',Au,2.3))+
      draw('M24 3 39 10V24Q38 34 24 45Q10 34 9 24V10Z','#9162e7')+
      fill('M12 12 24 6V41Q12 31 12 24Z','#c49bff')+line('M14 15 24 10 34 15V24Q34 30 24 37Q14 30 14 24Z',glow,1.8)+
      group(paw,'translate(15 14) scale(.38)')+star(38,7,4,white),
    gale:draw('M4 23Q17 19 27 6Q29 19 20 24Q32 22 42 13Q44 26 33 30Q43 27 47 31Q36 42 13 36L21 31Q12 34 5 31Z','#42dccc')+
      line('M7 27Q26 26 39 18M14 34 31 30',white,2.1)+star(40,8,5,'#d5fff1'),
    bloom:draw('M24 7Q34 0 35 14Q48 12 42 27Q46 35 32 36Q27 46 20 40Q7 41 8 30Q0 20 13 16Q11 6 24 7Z','#69e9a7')+
      draw('M24 15Q38 19 33 31Q24 41 15 31Q9 21 24 15Z','#ee7a9d')+dot(24,26,5,Au,ink,1.6)+star(13,11,3,white),
    meteor:draw('M7 34 10 20 22 13 30 14 44 3 40 22 44 20 35 37 19 45Z','#e45d5a')+
      fill('M22 17 38 7 32 26 37 21 29 35 20 30Z','#ffc36c')+draw('M11 29 22 25 29 34 22 42 10 39Z','#764868')+
      line('M15 31 20 29 23 33',white,1.7)+star(7,16,5,glow),
    mirror:draw('M24 3 42 15 38 33 24 44 10 33 6 15Z','#8f96e9')+
      draw('M24 8 35 16 33 30 24 38 15 30 13 16Z','#5268b6')+fill('M25 10 34 16 31 20 17 33 14 28Z','#aef5ff')+
      star(25,23,8,white)+star(39,11,5,mint),
    rush:draw('M6 12 29 12 40 21 28 39 9 39 17 25Z','#2fc8ac')+
      line('M8 18H20M10 30H20M20 16 31 24 24 34',white,2.4)+star(37,10,5,glow),
    ripple:draw('M8 24 23 10 40 24 23 38Z','#2cadd0')+
      line('M6 13Q23 0 43 13M6 36Q24 46 43 36',mint,2.5)+star(23,24,10,white),
    reprisal:draw('M24 5 39 13V25Q35 38 24 44Q13 37 9 25V13Z','#df7457')+
      draw('M29 11 16 26H24L19 37 34 21H25Z',glow)+star(36,10,4,white),
    kiweave:draw('M25 3Q12 16 9 27Q5 40 24 45Q43 40 39 27Q36 16 25 3Z','#35b9cf')+
      line('M14 31Q15 21 24 22Q33 22 34 31Q28 36 20 33',white,2.1)+star(24,15,5,mint),
    pounce:draw('M6 36 7 26 21 8 22 17 12 35ZM18 42 17 31 33 8 33 20 25 38ZM31 39 29 32 42 16 43 27 37 37Z','#de829f')+
      line('M9 32 18 17M21 37 30 20M34 34 40 25',white,1.8)+star(41,8,5,glow),
    resolve:draw('M24 5 38 12 43 25 36 38 24 44 12 38 5 25 10 12Z','#737faa')+
      draw('M24 36Q0 19 16 15Q22 14 24 19Q29 11 35 17Q43 23 24 36Z','#ff7899')+line('M10 27H18L22 22 26 30 30 25H38',white,2.7),
    up:'<path fill="#ffd363" d="M24 3 4 23h11v19h18V23h11z"/>',
    settings:'<path d="M20 3h8l2 5 5 2 6-1 4 7-4 5v6l4 5-4 7-6-1-5 2-2 5h-8l-2-5-5-2-6 1-4-7 4-5v-6l-4-5 4-7 6 1 5-2zM31 24a7 7 0 1 0-14 0 7 7 0 1 0 14 0" fill-rule="evenodd"/>',
    update:'<path d="M24 5V30M13 19l11 11 11-11M7 31v9h34v-9" stroke="currentColor" stroke-width="5" fill="none"/>',
    pause:'<path d="M13 8h8v32h-8zm15 0h8v32h-8z"/>',
    close:'<path d="M10 10 38 38M10 38 38 10" stroke="currentColor" stroke-width="6"/>',
    lock:'<rect x="9" y="20" width="30" height="23" rx="5"/><path fill="none" stroke="currentColor" stroke-width="5" d="M15 23V14a9 9 0 0 1 18 0v9"/>',
    help:'<circle cx="24" cy="24" r="19" stroke="currentColor" stroke-width="4" fill="none"/><path d="M17 18q0-9 9-7 10 3 3 10l-5 5v2m0 6v1" stroke="currentColor" stroke-width="4" fill="none"/>'
  };
})();
function icon(k){
  return '<svg viewBox="0 0 48 48" fill="currentColor" stroke="#301e33" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+(art[k]||art.storm)+'</svg>';
}

// One short, unambiguous thumb label and one silhouette per skill.
// The same SVG is used for selection, combat, and the XP reward.
const skillMarks={
 storm:['Lôi','M21 3L10 26H21L16 45L38 17H26L32 3Z','M25 8L18 24H27L21 37L34 18H24L28 8Z'],
 ice:['Bão','M24 3L29 15L41 8L36 20L46 24L36 29L41 41L29 34L24 46L19 34L7 41L12 29L2 24L12 19L7 8L19 15Z','M24 9V39M9 24H39M13 13L35 35M35 13L13 35'],
 fire:['Liên','M25 3Q28 15 39 18Q47 26 38 36Q33 44 23 45Q8 43 9 30Q10 22 17 17Q16 29 24 29Q31 21 25 3Z','M24 12Q27 22 32 25Q37 33 29 38Q20 40 18 32Q18 26 23 23Z'],
 gale:['Gió','M8 29Q3 18 13 10Q24 2 34 10Q43 17 37 26Q32 34 22 29Q17 26 21 21Q24 18 28 22Q29 16 23 14Q14 14 13 23Q11 31 19 35Q29 40 37 32L42 35Q32 48 17 42Q6 38 8 29Z','M12 26Q14 13 26 12Q36 13 37 22M16 34Q26 40 34 32'],
 meteor:['Đá','M7 5L26 13L43 5L36 23L44 37L27 33L12 44L14 27Z','M11 9L23 15L38 9L32 22L39 33L26 29L16 38L17 26Z'],
 mirror:['Khiên','M24 4L41 11V22Q41 37 24 45Q7 37 7 22V11Z','M24 10L35 14V23Q35 33 24 39Q13 33 13 23V14Z'],
 bloom:['Sen','M24 4Q32 14 24 29Q16 14 24 4ZM7 13Q19 15 21 31Q8 28 7 13ZM41 13Q29 15 27 31Q40 28 41 13ZM11 34Q20 30 24 34Q28 30 37 34Q32 43 24 44Q16 43 11 34Z','M12 37Q24 42 36 37M24 27V37'],
 moon:['Móng','M39 4Q14 15 11 40L5 32Q12 10 39 4ZM42 13Q24 22 23 43L16 37Q22 17 42 13Z','M42 24Q33 30 32 43L28 38Q30 29 42 24Z'],
 fork:['Chớp','M39 4L23 24H32L8 45L17 27H9L23 4Z','M25 18L40 14L35 22H45L25 34L32 24H22Z'],
 rail:['Tên','M28 5H44V21L38 16L15 39L9 33L32 10Z','M6 23L23 6M5 43L17 31M24 42L42 24'],
 nova:['Nhật','M24 2L30 11L41 7L38 18L47 24L38 30L41 41L30 37L24 46L18 37L7 41L10 30L1 24L10 18L7 7L18 11ZM24 14A10 10 0 1 0 24 34A10 10 0 1 0 24 14Z','M24 12A12 12 0 1 1 12 24'],
 execute:['Trảm','M36 4L44 12L24 31L18 25ZM8 22L26 40L19 43L15 36L8 44L4 40L12 33L5 29Z','M6 5L16 10L9 13L13 18M31 36L42 43M27 17L36 8'],
 fracture:['Nứt','M18 4L43 16L37 29L12 17ZM22 22L29 25L19 44L12 41Z','M4 21L11 26L5 31L13 34M34 34L40 31L38 39L45 40'],
 shard:['Vỡ','M24 2L35 17L22 22L25 29L12 23L14 12ZM10 27L17 31L11 42L4 36ZM28 23L41 16L44 33L34 41Z','M24 5L22 15M31 27L37 33M20 37L23 43'],
 venom:['Nọc','M6 31Q3 9 41 5Q41 34 20 34L27 19Z','M4 41L27 19M33 29Q20 44 33 44Q44 44 33 29Z'],
 push:['Sóng','M3 28Q14 3 34 8Q43 10 43 22Q33 14 26 25L41 24Q31 42 5 40L19 29Z','M8 26Q21 9 34 12M7 36Q21 36 31 29'],
 ambush:['Tiễn','M24 4L36 33L24 28L12 33ZM20 30H28V43H20Z','M4 33L10 14L15 23M33 23L38 14L44 33'],
 veil:['Khói','M12 40Q-2 33 8 21Q6 8 21 11Q32 0 40 14Q49 23 38 29Q46 41 29 42Z','M7 26Q24 11 40 23Q24 37 7 26ZM24 21V28'],
 siphon:['Hút','M23 3Q2 25 12 38Q24 49 35 38Q46 26 23 3ZM23 15L17 27H24L21 35L31 23H25Z','M5 8V21L10 16M43 8V21L38 16'],
 snare:['Rễ','M21 4H29L28 20L43 11L38 24L29 28L39 43L24 33L12 43L17 28L6 25L3 11L19 21Z','M23 8L24 25M12 32L5 38M37 32L44 38'],
 echo:['Vọng','M4 20H12L25 9V39L12 29H4Z','M30 17Q39 24 30 31M35 9Q52 24 35 39M10 24H18'],
 fan:['Quạt','M6 15Q24 0 42 15L26 39H22Z','M6 15L26 39M15 10L24 38M33 10L24 38M42 15L22 39M17 41H31'],
 mine:['Bom','M16 12H30V19Q44 23 39 36Q34 46 17 43Q0 38 7 25L16 19Z','M14 28L30 36M30 28L14 36M23 12L29 6L36 10M39 3V14M34 8H44'],
 lotus:['Đài','M24 4Q34 16 24 35Q14 16 24 4ZM4 13Q17 16 21 35Q5 31 4 13ZM44 13Q31 16 27 35Q43 31 44 13Z','M7 38Q24 45 41 38M24 25V32'],
 hunt:['Săn','M6 29L12 8L23 20L34 8L42 29L24 37Z','M3 23H14M34 23H45M24 3V13M24 32V45M19 25L24 20L29 25L24 30Z'],
 frost:['Kim','M34 4L44 4L43 14L10 40Z','M6 34L18 19M18 42L33 29M23 11L27 15L21 21'],
 spark:['Tàn','M12 11L26 18L37 5L34 19L46 25L32 29L34 43L23 34L10 40L14 28L2 22L16 20Z','M27 15L19 25H28L21 34'],
 crescent:['Liềm','M36 5Q3 12 10 35Q17 51 42 32Q18 36 23 21Q27 11 36 5Z','M7 5L10 16L19 10M5 21Q12 9 25 7'],
 bane:['Tẩy','M25 4L31 17L44 23L31 29L24 44L18 29L4 23L17 17Z','M5 5L14 14M34 34L43 43M21 23H28'],
 charge:['Tụ','M18 2H36L27 17H42L15 46L21 27H6Z','M5 8H14M3 15H11M33 36H43M29 42H37'],
 lance:['Giáo','M42 5L36 24L30 19L10 43L5 38L27 16L23 11Z','M17 15L32 30M11 33L17 37M31 13L39 8'],
 orbit:['Vệ','M24 14A10 10 0 1 1 24 34A10 10 0 1 1 24 14ZM7 6L13 12L7 18L1 12ZM39 30L45 36L39 42L33 36Z','M11 9Q33-3 42 23M37 39Q15 51 5 25M20 26L28 20'],
 brand:['Ấn','M9 4H39V35L24 44L9 35ZM16 12H32V31L24 36L16 31Z','M19 25L24 13L30 25L24 31Z'],
 roar:['Gầm','M5 6L16 11L24 8L33 11L43 6L40 32L24 44L8 32Z','M10 17L18 21M38 17L30 21M16 32L19 27H29L32 32M21 35H27'],
 rescue:['Hồi','M17 5H31V17H43V31H31V43H17V31H5V17H17Z','M10 24H18L22 18L26 30L31 24H38'],
 twin:['Song','M4 5L15 9L37 36L33 42L10 17ZM44 5L33 9L11 36L15 42L38 17Z','M6 30L21 42M42 30L27 42'],
 altar:['Lư','M9 19H39L34 36H14ZM7 36H41V42H7Z','M4 23L9 29M44 23L39 29M17 15Q12 9 20 5M27 15Q33 11 29 4M18 27H30'],
 crush:['Chấn','M3 19L20 25L13 31L21 43L4 35ZM45 19L28 25L35 31L27 43L44 35Z','M24 3V21L15 12M24 21L34 12M23 28L20 33L25 35L22 44'],
 tide:['Ngục','M5 30Q11 11 29 5Q24 15 35 20Q47 25 39 37Q33 45 13 41L23 38L9 36Z','M13 28Q25 16 33 27Q36 37 25 35Q18 32 25 28'],
 shield:['Gai','M24 4L34 11L44 5L40 26L45 30L24 45L3 30L8 26L4 5L14 11Z','M24 12V35L13 25M24 35L35 25'],
 clap:['Sấm','M5 11L17 5L24 13L31 5L43 11L40 27L32 34H14L8 27Z','M28 9L18 23H28L18 42L38 21H28'],
 focus:['Mắt','M2 24Q22-5 46 24Q22 53 2 24ZM24 14A10 10 0 1 0 24 34A10 10 0 1 0 24 14Z','M24 18V29M24 3V8M24 40V45'],
 cross:['Thập','M19 3H29V19H45V29H29V45H19V29H3V19H19Z','M24 7V41M7 24H41M19 19L29 29M19 29L29 19'],
 back:['Kích','M6 43L26 8L43 4L36 18Z','M14 19L29 34M39 25Q49 40 30 42L34 36'],
 beacon:['Rằm','M24 4A20 20 0 1 0 24 44A20 20 0 1 0 24 4ZM31 9Q10 19 26 37Q2 26 19 11Z','M31 14V26M25 20H37M32 30L35 33'],
 bladefall:['Mưa','M5 8H14L12 30L8 35ZM19 4H29L24 43L19 32ZM34 10H43L40 32L35 37Z','M4 15H15M17 12H31M32 17H44'],
 snow:['Lở','M3 34L15 11L22 18L30 4L45 34Z','M10 27L16 20L20 25L28 13L34 21L37 19M8 41H34'],
 oath:['Thề','M24 43Q-7 22 8 11Q17 6 24 16Q30 6 40 11Q55 23 24 43Z','M24 5L19 21H28L21 32M7 39L14 34M41 39L34 34'],
 silk:['Tơ','M24 3L43 14V34L24 45L5 34V14ZM24 13L34 19V29L24 35L14 29V19Z','M24 4V44M5 14L43 34M5 34L43 14'],
 comet:['Sao','M44 4L35 34Q29 50 13 41Q-2 29 14 17Z','M18 21L36 10M29 27L39 17M14 31L19 25L25 31L19 37Z']
};
const skillColors={storm:['#be82ff','#f6e6ff'],ice:['#45bafa','#ddffff'],fire:['#fa6335','#ffe17b'],meteor:['#ff9b32','#fff4b1'],mirror:['#ffc24a','#fffbd0'],bloom:['#38cca0','#e1ffc1'],gale:['#25cfcd','#e5fffd']};
// Facet highlights in the same 48-unit space as the atlas. Inventory,
// shop, roll cards, pickup ribbons and the attack key all use gearIcon().
const relicInlay={
  fairBow:'<path fill="#ffce57" d="M9.2 25L13 22.2 16.7 25 13 27.7Z"/><path fill="#ce1c45" d="M10.8 25L13 23.3 15.2 25 13 26.5Z"/><path fill="#d0ffca" d="M33 21.8L40.2 21.6 35.4 22.9Z"/><path fill="#fff1ca" d="M18.6 7.6L20 6.9 21.7 7.8 20.1 8.6Z"/>',
  fairMaul:'<path fill="#ffb730" d="M27.9 10L32.2 11.8 36.7 9.9 34.8 14.4 36.7 19 32.2 17 27.8 18.9 29.7 14.4Z"/><path fill="#ff761c" d="M32.2 11.7L34.9 14.4 32.2 17.1 29.5 14.4Z"/><path fill="#fff7bb" d="M28 10L32.2 11.8 36.2 10.5 32.2 14.3Z"/>',
  fairDuals:'<path fill="#ffda52" d="M8.1 18.7Q6.4 12.5 12.8 6Q8.8 12.5 8.1 18.7M39.9 18.7Q41.6 12.5 35.2 6Q39.2 12.5 39.9 18.7"/><path fill="#be1531" d="M17.6 32L19 30.2 20.9 31.4 19.1 33.4ZM27.3 31.4L29.1 30.2 30.6 32 29 33.4Z"/>'
};
// The atlas follows the authored rows, independently of shop or combat order.
// Use the original glyph as an offline/loading fallback under the painting.
const skillTiles=Object.fromEntries(Object.keys(skillMarks).map((id,i)=>{
  const col=i%5,row=Math.floor(i%25/5),sheet=i<25?1:2;
  const edges=sheet===1?[0,250,485,721,967,1254]:[0,250,501,752,1002,1254];
  const h=edges[row+1]-edges[row],w=1254/5;
  const side=Math.min(h,w)-6, scale=48/side;
  const x=24-(col+.5)*w*scale,y=24-(edges[row]+h/2)*scale;
  return [id,'<image href="skills-'+sheet+'.webp" x="'+x.toFixed(2)+'" y="'+y.toFixed(2)+'" width="'+(1254*scale).toFixed(2)+'" height="'+(1254*scale).toFixed(2)+'"/>'];
}));
function skillGlyph(a){
  const [,shape,detail]=skillMarks[a.key];
  if(!shape)return icon(a.pose);
  const [body,shine]=skillColors[a.pose];
  return '<svg class="skillImage" viewBox="0 0 48 48" data-art="'+a.key+'" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+
    '<path d="'+shape+'" fill="'+body+'" fill-rule="evenodd" stroke="#1c203c" stroke-width="2.2"/>'+
    '<path d="'+detail+'" fill="none" stroke="#39233e" stroke-width="5.3"/><path d="'+detail+'" fill="none" stroke="'+shine+'" stroke-width="2.8"/>'+skillTiles[a.key]+'</svg>';
}
