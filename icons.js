// Tidal Isles • vector miniatures. Each icon is self-contained, including in repeated lists.
const ink='#17394a', deep='#1d5063', teal='#227f87', jade='#50b8af', ice='#a7ebe0',
  white='#fff9e5', ivory='#f5e3b7', tan='#d09a64', ochre='#b96b35', wood='#915335',
  red='#dd6044', ruby='#a14132', coral='#ff9970', gold='#f4b945', butter='#ffe98a',
  blue='#74bad0', shadow='#647786', rock='#98a6a7', mist='#d7e3db', none='none'
const p=(d,c,s=ink,w=2.25)=>'<path d="'+d+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const f=(d,c)=>p(d,c,none,0)
const line=(d,s=ink,w=2)=>p(d,none,s,w)
const el=(x,y,a,b,c,s=ink,w=2)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'" fill="'+c+'" stroke="'+s+'" stroke-width="'+w+'"/>'
const dot=(x,y,r,c,s=none,w=2)=>el(x,y,r,r,c,s,w)
const tr=(t,v)=>'<g transform="'+t+'">'+v+'</g>'
const mul=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const rotate=(n,fn)=>mul(n,i=>tr('rotate('+(i*360/n)+' 32 32)',fn(i)))
const wave=(x,y)=>tr('translate('+x+' '+y+')',line('M0 0q3 3 6 0t6 0',teal,2))
const gem=(a,b)=>p('M0 -29L6 -6L29 0L6 6L0 29L-6 6L-29 0L-6 -6Z',a,ink,2.6)+f('M0 0V-27L5 -5ZM0 0H27L5 5ZM0 0V27L-5 5ZM0 0H-27L-5 -5Z',b)
const star=tr('translate(32 32)',tr('rotate(45) scale(.79)',gem(gold,ochre))+gem(butter,gold)+line('M0 -22V-7M-22 0H-8',white,1.8)+dot(0,0,4.7,gold,ink,1.8)+dot(-1,-1,1.8,white))
const fish=tr('rotate(-30 32 32)',
  p('M16 28Q25 14 36 17Q32 11 27 11Q43 4 48 19Q58 23 61 32Q58 43 44 46L32 52L34 47Q24 45 16 36L5 44L9 32L5 19Z',jade,ink,2.8)+
  f('M17 32Q35 39 46 32L59 33Q53 47 36 45Q26 44 17 32',white)+
  f('M17 29Q31 13 46 20Q56 24 57 28Q45 20 17 29M7 23L15 29L11 32L15 35L7 40L11 32',teal)+
  line('M43 21Q35 33 45 43M16 28V36M55 34L60 32',ink,2)+
  p('M38 35L27 39L32 31Z',gold,ink,1.8)+
  dot(50,28,4.4,white)+dot(51,28,2.9,ink)+dot(50.5,27,1,white)+
  line('M23 28Q34 20 40 22',ice,2.4)+line('M23 30L26 34M28 28L30 30M33 26L35 28',teal,1.8))
const log=(x,y)=>tr('translate('+x+' '+y+')',
  p('M-4 -8L20 -19C31 -24 37 -5 28 -1L3 10Z',wood,ink,2.5)+
  f('M-4 -7L20 -18Q27 -21 30 -14L1 -2',tan)+line('M10 -5L27 -13',ochre,2)+line('M12 0L19 -3M23 -5L28 -7',ink,1.6)+
  el(0,1,8.8,9.6,ivory,ink,2.4)+el(0,1,4.8,5.7,tan,ochre,1.4)+dot(0,1,1.8,wood)+line('M-4 -5L-2 -2',ochre,1.6))
const logs=log(14,39)+log(34,47)+log(23,26)
const crystals=p('M17 51L6 29L9 17L21 22L27 47Z','#5daec7')+
  f('M8 29L10 20L15 30L20 50Z',ice)+line('M7 29L16 30L21 22L16 30L21 46',deep,1.5)+
  p('M24 49L19 19L30 5L43 17L39 49Z','#6199be',ink,2.6)+
  f('M20 19L30 7L33 22Z',white)+f('M33 22L42 17L39 48L31 48Z','#42658f')+
  f('M20 20L31 23L30 47L25 47Z','#acdfeb')+line('M20 19L32 23L43 17M30 6L32 23L31 46',deep,1.7)+
  p('M31 48L44 25L57 21L58 35L45 51Z',teal)+
  f('M44 26L55 23L49 34L35 44Z',ice)+line('M44 25L50 34L57 35M50 34L36 50',deep,1.7)+
  p('M6 47L14 40L22 43L28 38L37 46L45 44L56 51L52 57L33 59L13 56Z',shadow)+
  f('M8 47L14 42L19 44L14 49ZM24 44L28 40L35 46L27 46ZM38 47L45 45L52 51L43 50Z',mist)+
  line('M22 44L17 50L21 55M37 46L41 52L37 57',ink,1.8)
const crate=p('M6 17L31 6L58 17V46L32 59L6 47Z',tan,ink,2.7)+
  f('M7 17L31 7L57 17L32 28Z',ivory)+f('M32 28L57 18V45L32 57Z',wood)+f('M10 24L28 32V51L10 43Z',ochre)+
  line('M6 17L32 29L58 17M32 29V58M11 30L26 37M11 37L26 44M37 36L53 29M37 44L53 36',wood,1.5)+
  line('M10 43L27 32M36 32L54 44',wood,5.8)+line('M10 43L27 32M36 32L54 44',tan,3.5)+
  p('M16 13L23 10L49 21V50L42 54V24Z',teal,ink,1.8)+f('M18 13L23 11L47 21L43 23Z',jade)+
  p('M42 11L48 13L24 25V55L17 52V22Z',jade,ink,1.8)+f('M19 22L42 12L46 13L24 24Z',ice)+
  line('M6 17L32 29L58 17M32 29V58',ink,2.2)+dot(20.5,29,1.8,butter)+dot(45.5,28,1.8,butter)
const stack=(x,y,n)=>tr('translate('+x+' '+y+')',
  mul(n,i=>tr('translate(0 '+(-i*7)+')',p('M-17 0V7C-17 18 17 18 17 7V0Z',gold,ink,2.3)+f('M7 2L15 0V8Q14 11 7 12Z',ochre)+line('M-11 5V11M-6 7V13',butter,2)))+
  tr('translate(0 '+(7-n*7)+')',el(0,0,17,8.8,butter,ink,2.4)+el(0,0,11.8,5.3,gold,ochre,1.4)+f('M-6 0L0 -3L7 0L0 3Z',ivory)))
const coins=stack(22,35,4)+stack(42,42,2)+f('M50 3Q50 12 59 13Q50 14 50 23Q49 14 41 13Q49 12 50 3',gold)
const pond=p('M4 43L30 31L60 43V49L34 61L4 49Z',teal)+
  p('M4 43L30 31L60 43L34 55Z',jade)+line('M9 43L34 53L55 43M19 41L26 44',ice,1.8)
const grass=p('M5 40L19 34L41 32L59 40L56 51L36 59L18 54L7 49Z',shadow)+
  f('M6 42L15 46L19 53L9 49ZM26 48L42 48L36 58L29 55Z',rock)+
  line('M16 44L18 53M32 50L36 58M49 46L46 53',ink,1.7)+
  p('M5 40L19 34L41 32L59 40L47 47L31 51L14 46Z','#80b56c')+
  f('M8 40L23 35L15 40L25 45L13 43Z','#d4db85')
const cabin=(wall,roof)=>p('M15 25L29 13L53 23V41L38 48L15 40Z',wall)+
  p('M38 48V31L45 19L53 23V41Z',tan,ink,1.7)+
  p('M10 25L22 10L47 17L57 29L53 31L46 23L38 34Z',roof)+
  f('M47 19L54 29L53 29L46 21L37 32L34 31Z',ruby)+line('M15 24L23 13L40 18',ivory,1.7)+
  p('M23 42V32L31 35V44Z',wood,ink,1.8)+line('M19 32V36M34 36V40M43 34V39M48 32V37',deep,2.7)
const pine=(x,y,k)=>tr('translate('+x+' '+y+') scale('+k+')',line('M0 0V-8',wood,4)+
  p('M0 -33L-9 -17H-6L-13 -5L0 -2L13 -5L6 -17H9Z','#238073',ink,2.1)+
  f('M-7 -18L0 -29L-1 -6L-10 -7L-4 -16Z','#72b584'))
const dock=p('M7 39L30 30L57 38L34 49V54L9 46Z',wood)+
  p('M7 39L30 30L57 38L34 49Z',tan)+line('M16 37L42 45M25 33L51 41',wood,1.6)+
  line('M10 46V35M34 54V44M55 46V35',ink,4.7)+line('M10 43V35M34 51V44M55 43V35',tan,2)
const fishPier=pond+dock+tr('translate(8 6) scale(.65)',cabin(white,teal))+
  line('M39 37V10H54V22',ink,2.5)+line('M39 20L48 10',ink,2.5)+
  tr('translate(40 36) rotate(-65) scale(.31)',fish)+
  dot(18,38,4.3,white,ruby,2.8)+dot(18,38,2,ink)
const mill=grass+pine(47,38,1.06)+pine(25,33,.87)+tr('translate(-3 10) scale(.79)',cabin(ivory,red))+
  tr('translate(30 26) scale(.5)',logs)
const mine=grass+p('M10 40L14 22L27 8L41 15L53 30L50 42L33 48Z',rock)+
  f('M15 24L27 10L39 16L29 21L22 17ZM12 39L16 24L21 20L19 39Z',mist)+
  f('M30 22L41 16L52 31L49 42L32 47L26 34Z',shadow)+
  p('M16 40V30Q24 13 35 29V46Z',ink)+
  line('M16 40V27L35 30V43M13 26L37 30',wood,4.3)+line('M13 25L37 29M16 27V39',tan,2)+
  line('M20 39L11 50M30 42L22 54M15 43L29 48M12 47L24 52',ink,2)+
  tr('translate(30 20) scale(.53)',crystals)
const works=grass+line('M43 18Q48 14 44 10Q41 6 50 4',rock,4)+
  p('M34 34L35 10H46L48 34Z',red)+f('M36 14H45V19H36ZM35 24H46V29H35Z',white)+
  line('M34 9H47',ink,3)+p('M10 40V18L24 29V19L37 30V21L53 32V42L38 50Z',tan)+
  f('M11 25L37 34V48L11 39Z',ivory)+p('M38 32V49L53 42V32L45 26Z',ochre)+
  line('M11 18L24 29M24 19L37 30M37 21L53 32',deep,3.8)+line('M16 31V35M24 34V38M32 37V41',deep,3.6)+
  p('M42 46V36L49 34V43Z',deep,ink,1.8)
const bazaar=grass+
  p('M11 28L27 19L53 28V44L37 51L11 42Z',ivory)+
  p('M37 32L53 27V44L37 51Z',tan)+line('M42 34V41M48 32V39',deep,3)+
  p('M14 30L33 35V46L14 40Z',deep,ink,1.5)+
  p('M12 38L34 44V48L12 42Z',ochre,ink,1.5)+
  dot(17,37,3,red,ink,1.25)+dot(23,39,3,butter,ink,1.25)+dot(29,41,3,jade,ink,1.25)+
  line('M25 17V5',ink,2.5)+p('M25 4L41 8L25 12Z',red,ink,1.7)+
  p('M7 22L23 12L49 19L57 27L39 35L7 26Z',red)+
  f('M41 30L49 21L55 27L41 33Z',ruby)+
  mul(5,i=>tr('translate('+(7+6.6*i)+' '+(22+i*1.75)+')',p('M0 0L14 -10L20 -8.5L6.6 2V6Q3 10 0 4Z',i%2?white:red,ink,1.45)))
const hotel=grass+pine(51,42,.8)+
  p('M12 40V17L32 8L48 15V43L34 50Z',ivory)+p('M34 22L48 15V43L34 50Z',tan)+
  p('M8 17L16 8L31 3L45 8L52 16L34 25Z',red)+
  f('M34 23L39 13L44 10L50 15Z',ruby)+line('M13 16L18 10L34 15',ivory,1.8)+
  line('M17 24V27M23 26V29M29 28V31M17 33V36M29 37V40M39 27V30M44 24V27M39 36V39M44 33V36',deep,3.3)+
  p('M19 43V36L26 38V46Z',wood,ink,1.8)+p('M13 32L20 31L29 34L27 39L12 35Z',jade,ink,1.7)
const bank=grass+p('M7 43V37L27 27L56 37V43L38 52Z',rock)+
  p('M8 38L28 29L56 37L38 47Z',mist)+
  p('M14 36V20L32 14L51 23V37L37 43Z',deep)+
  mul(4,i=>tr('translate('+(12+i*7.5)+' '+(17+i*2.4)+')',p('M0 0H5V18L7 21L-2 19L0 17Z',white,ink,1.45)))+
  line('M43 24V38M49 22V35',ivory,4)+
  p('M8 18L24 4L43 6L56 19L37 27Z',ivory)+p('M24 4L43 6L56 19L37 27Z',teal)+
  line('M9 18L37 27L56 19',ink,3.5)+dot(23,15,3.6,gold,ochre,1.5)
const port=pond+dock+tr('translate(4 10) scale(.62)',cabin(ivory,red))+
  p('M35 40V8H41V38Z',gold)+line('M38 30L55 9M39 18L25 8M54 10V23',ink,2.5)+
  line('M23 8H57',ink,5.5)+line('M23 8H57',gold,2.2)+tr('translate(44 21) scale(.29)',crate)
const wtc=grass+p('M11 40L27 34L55 40L37 50Z',mist)+
  p('M23 37V9L36 4L46 9V36L34 42Z',teal)+
  f('M24 11L33 16V40L24 36Z',jade)+p('M23 9L36 4L46 9L34 15Z',ice,ink,1.9)+
  line('M34 15V41',deep,2)+
  mul(4,i=>tr('translate(0 '+i*5+')',line('M26 16L32 19M36 19L43 15',white,1.7)))+
  p('M11 40V22L20 18L29 22V45Z',ivory)+p('M11 22L20 18L29 22L20 27Z',gold,ink,1.8)+
  line('M20 27V42M14 29L20 32L26 29M14 35L20 38L26 35',deep,1.8)+
  tr('translate(31 23) scale(.48)',star)
const tower=p('M21 48L26 17H38L43 48Q31 54 21 48Z',white,ink,2.6)+
  f('M33 18H37L42 47L36 49Z',ivory)+
  f('M26 21Q32 23 38 21L39 29Q32 32 25 29ZM24 36Q32 39 40 36L41 44Q32 47 23 44Z',red)+
  f('M34 22L37 21L39 29L35 30ZM36 37L40 36L41 44L37 45Z',ruby)+
  line('M29 25V27M30 33V34M30 49V45',ink,3)+
  p('M25 17V10H39V17Z',gold)+line('M30 11V15M34 11V15',butter,2.3)+
  p('M22 10L32 3L42 10Z',red,ink,2.3)+line('M21 17H43M32 2V4',ink,3)
const beacon=grass+tr('translate(2 -1) scale(.94)',tower)+pine(47,42,.54)
const seal=dot(32,32,27.6,deep,ink,2)+dot(32,32,24.4,teal,ivory,1.4)+
  f('M9 36Q19 34 26 24L38 24Q48 35 55 36A24 24 0 0 1 9 36',jade)+
  line('M17 11L9 8M47 11L55 8M16 17L5 17M48 17L59 17M16 23L9 26M48 23L55 26',gold,2)+
  line('M24 17L18 14V20ZM40 17L46 14V20Z',butter,2)+
  tr('translate(0 1)',tower)+
  p('M10 49L19 42L26 44L32 42L39 42L48 40L55 49L33 56Z',shadow)+
  f('M14 47L19 44L26 45L20 48ZM28 46L33 43H39L36 47ZM42 44L48 42L50 45Z',mist)+
  line('M24 45L28 50M39 43L36 50',ink,1.8)+
  p('M3 42Q10 42 17 47Q25 52 33 48Q38 45 42 46C51 47 48 34 59 35Q55 39 57 45Q59 51 49 54Q38 65 24 60Q10 56 3 42Z',jade,ink,2.4)+
  f('M6 44Q15 48 17 50Q24 54 35 50C44 45 49 51 55 38Q52 51 43 51C33 51 20 62 6 44',white)+
  f('M17 54Q28 60 38 54L50 52Q35 66 17 54Z',deep)+line('M24 56Q28 58 38 55',ice,1.7)+
  dot(14,39,2,white)+dot(50,32,1.5,white)+dot(58,29,1.9,ice)+dot(7,35,1.5,ice)
const bridge=pond+p('M5 42V34L39 16L60 25V37L45 44V34Q27 37 30 49L23 53Z',shadow)+
  p('M23 53V42L60 24V37L48 43Q49 30 35 40Q32 43 32 49Z',rock)+
  p('M5 34L40 15L60 24L23 43Z',ivory)+
  line('M14 30L31 38M22 26L39 34M31 21L48 29',tan,1.8)+
  line('M6 34V24L40 6V15M23 42V32L59 15V24M23 39L59 22M7 31L40 13M17 26V18M31 20V10M35 35V25M47 29V19',ink,3)+
  line('M6 24L40 6M23 32L59 15',tan,2)
const route=p('M7 42L58 39L48 53L20 54Z',red,ink,2.7)+
  f('M13 46L54 43L48 52L21 53Z',wood)+line('M10 44L55 41',ivory,2.1)+
  line('M35 41V5',ink,3.5)+p('M35 4L52 8L35 12Z',red,ink,1.9)+
  p('M31 9C26 17 15 26 7 37L31 35Z',white,ink,2.5)+
  f('M29 15Q22 24 18 34L30 34Z',ivory)+
  p('M39 14Q51 22 57 35L39 34Z',jade,ink,2.5)+f('M40 18L41 33L49 33Q46 24 40 18',ice)+
  p('M5 51Q11 54 16 50Q21 54 27 51Q32 55 39 50Q47 54 52 50L59 49Q55 56 47 56Q42 60 32 57Q23 61 17 56Q8 57 5 51Z',jade)+
  line('M17 52Q22 55 27 53Q31 57 40 52',white,1.8)
const land=pond+tr('translate(3 -2) scale(.9)',grass)+pine(37,38,1.06)+pine(22,40,.73)+pine(46,43,.5)+
  tr('translate(2 15) scale(.55)',cabin(ivory,red))
const card=tr('rotate(-17 31 34)',p('M14 7H49Q52 7 52 10V53Q52 57 49 57H15Q11 57 11 53V11Q11 7 14 7',ivory,ink,2.8))+
  tr('rotate(11 33 32)',
    p('M18 6H51Q55 6 55 10V53Q55 57 51 57H18Q14 57 14 53V10Q14 6 18 6Z',teal,ink,2.6)+
    line('M18 10H51V53H18Z',ivory,1.7)+
    dot(22,14,1.5,gold)+dot(47,49,1.5,gold)+
    dot(34.5,31.5,11.3,deep,ice,1.5)+tr('translate(17.5 14.5) scale(.53)',star))
const order=tr('rotate(12 32 32)',p('M18 9H46L50 54H18Z',white)+
  p('M11 16Q7 5 18 5H50Q56 5 56 16Z',tan)+
  p('M9 50Q9 46 12 46H47V57H17Q9 57 9 50Z',tan)+
  p('M17 5H50Q44 7 44 14V48Q44 56 50 57H15Q21 56 21 48V15Q21 7 17 5Z',ivory)+
  f('M21 7H46Q43 9 43 15V44L23 51V14Q23 10 21 7',white)+
  line('M27 15H38M26 23H39M26 29H35M26 35H31',ochre,2.1)+
  p('M40 41L37 60L45 55L52 59L51 42Z',red,ink,2.2)+dot(45,39,9.6,ruby,ink,2.2)+
  dot(45,39,6.6,red,coral,1.5)+f('M45 33L47 37L51 39L47 41L45 45L43 41L39 39L43 37Z',butter))
const shell=p('M31 9Q40 2 45 13Q55 10 56 22Q65 28 54 41L43 51H21L9 41Q-1 28 8 22Q9 12 19 13Q23 2 31 9Z',coral)+
  f('M11 25L16 18L30 47ZM21 14L27 10L30 41ZM34 12L41 12L35 42ZM46 16L52 20L36 44Z',ivory)+
  line('M8 22L23 41M19 13L27 38M32 9V38M45 13L37 38M56 22L42 40',ruby,1.8)+
  el(32,45,23,12,ruby,ink,2.3)+dot(32,37.5,13.2,mist,ink,2.2)+dot(30.8,35.6,11,white)+dot(28,31,4,'#fff')+
  p('M8 43Q31 55 55 43Q50 59 32 59Q15 59 8 43Z',coral)+line('M12 46Q31 55 51 46',ivory,2)
const flag=line('M17 57L13 7',ink,5)+line('M17 55L13 7',tan,1.9)+
  p('M14 11C31 -1 40 19 56 10L57 34C41 43 33 21 16 36Z',red,ink,2.7)+
  f('M15 12Q23 6 32 11Q43 16 54 13Q44 21 30 15Q23 12 16 17Z',coral)+
  f('M27 12Q37 15 37 21L38 28Q32 26 28 28Z',ruby)+dot(13,7,4,gold,ink,2.1)
const sun=rotate(8,()=>line('M32 4V10',ink,5)+line('M32 4V10',gold,2.5))+
  dot(32,32,17.4,gold,ink,2.6)+dot(30,30,14.4,butter)+line('M21 33Q21 22 31 21',white,3.3)
const cloud=p('M16 41C0 41 3 21 16 22C16 3 43 2 46 20C62 18 64 40 49 41Z',rock,ink,2.5)+
  f('M8 32Q8 24 18 24C18 6 42 4 45 22Q56 19 57 31Q54 36 44 36H16Q11 36 8 32',mist)+
  line('M22 20Q26 10 35 14M13 29Q15 27 18 28',white,3)
const rain=tr('translate(0 -3)',cloud)+line('M18 44L12 54M32 44L24 58M46 44L40 54',deep,5.5)+line('M18 44L12 54M32 44L24 58M46 44L40 54',blue,2.6)
const fog=tr('translate(0 -5)',cloud)+line('M8 40H40M48 40H56M14 48H50M8 56H22M30 56H55',deep,5)+line('M8 40H40M48 40H56M14 48H50M8 56H22M30 56H55',mist,2.7)
const night=p('M34 6C-5 9 0 61 35 57Q53 54 58 34C36 51 15 23 34 6Z',gold,ink,2.8)+
  f('M28 9C6 12 1 51 36 51Q48 50 54 40C33 52 13 25 28 9',butter)+
  line('M12 32Q12 23 18 19',white,3)+tr('translate(36 5) scale(.39)',star)+dot(38,29,2.8,butter,ink,1.5)
const artworks={fish,wood:logs,ore:crystals,goods:crate,gold:coins,star,
  b_fish:fishPier,b_wood:mill,b_ore:mine,b_factory:works,b_market:bazaar,b_hotel:hotel,
  b_bank:bank,b_port:port,b_light:beacon,b_world:wtc,
  bridge,route,land,card,order,shell,flag,sun,rain,fog,night,seal}
export function art(id){
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g stroke-linejoin="round" stroke-linecap="round">'+(Object.hasOwn(artworks,id)?artworks[id]:'')+'</g></svg>'
}
