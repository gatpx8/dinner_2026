// 離乳食の食材と、毎回の献立の組み立て。
// 生年月日や食べた記録はここには書かない（使う人の端末にだけ保存する）。
// 量と時期は「授乳・離乳の支援ガイド（2019年改定版）」と自治体の離乳食資料に合わせた目安。
"use strict";
const B_STAGE={7:{n:"中期",s:"舌でつぶせる、豆腐くらいの固さ",cut:"つぶすか、2mmほどに刻む"},9:{n:"後期",s:"歯ぐきでつぶせる、バナナくらいの固さ",cut:"5mm角"},12:{n:"完了期",s:"歯ぐきで噛める、肉だんごくらいの固さ",cut:"1cm角"}};
const B_AMT={7:{rice:"50〜80g",veg:"10〜15g",fish:"10〜15g",tofu:"30〜40g",dairy:"50〜70g",yolk:"1個まで",egg:"1/3個まで",g:12},9:{rice:"80〜90g",veg:"15〜20g",fish:"15g",tofu:"45g",dairy:"80g",yolk:"1個",egg:"1/2個",g:18},12:{rice:"80〜90g",veg:"20〜25g",fish:"15〜20g",tofu:"50〜55g",dairy:"100g",yolk:"1個",egg:"1/2〜2/3個",g:22}};
// k:種類 m:始める月齢の目安 w:夕食の材料名と照らす語 a:アレルギー表示が必要な成分
const B_FOOD=[
 {id:"rice",n:"米（おかゆ）",k:"staple",m:5},
 {id:"somen",n:"そうめん",k:"staple",m:6,a:"小麦"},
 {id:"udon",n:"うどん",k:"staple",m:6,a:"小麦"},
 {id:"bread",n:"食パン",k:"staple",m:6,a:"小麦・乳"},
 {id:"oat",n:"オートミール",k:"staple",m:7},
 {id:"tofu",n:"豆腐",k:"prot",t:"tofu",m:6,a:"大豆",w:/^(絹|木綿)?豆腐/,shop:"絹豆腐"},
 {id:"tara",n:"たら",k:"prot",t:"fish",m:6,w:/^(生たら|たら|白身魚)/},
 {id:"yolk",n:"卵黄",k:"prot",t:"yolk",m:6,a:"卵",shop:"卵"},
 {id:"yogurt",n:"無糖ヨーグルト",k:"prot",t:"dairy",m:7,a:"乳"},
 {id:"sake",n:"鮭",k:"prot",t:"fish",m:7,a:"さけ",w:/^生鮭/,shop:"生鮭"},
 {id:"shirasu",n:"しらす",k:"prot",t:"shirasu",m:6,w:/^しらす/},
 {id:"sasami",n:"鶏ささみ",k:"prot",t:"chick",m:7,a:"鶏肉"},
 {id:"natto",n:"納豆",k:"prot",t:"natto",m:7,a:"大豆",w:/^(ひきわり)?納豆/},
 {id:"tai",n:"たい",k:"prot",t:"fish",m:6,w:/^鯛$/},
 {id:"mune",n:"鶏むね肉",k:"prot",t:"chick",m:7,a:"鶏肉",w:/^鶏むね肉/},
 {id:"tuna",n:"ツナ水煮（食塩不使用）",s:"ツナ",k:"prot",t:"tuna",m:7},
 {id:"karei",n:"かれい",k:"prot",t:"fish",m:6,w:/^かれい/},
 {id:"cottage",n:"カッテージチーズ",k:"prot",t:"cottage",m:7,a:"乳"},
 {id:"white",n:"卵白",k:"other",m:7,a:"卵",need:"yolk"},
 {id:"maguro",n:"まぐろ（赤身）",s:"まぐろ",k:"prot",t:"fish",m:7,need:"tara",fe:1},
 {id:"torihiki",n:"鶏ひき肉",k:"prot",t:"mince",m:8,a:"鶏肉",w:/^鶏ひき肉/,need:"sasami"},
 {id:"kajiki",n:"かじき",k:"prot",t:"fish",m:9,w:/^かじき/},
 {id:"momo",n:"鶏もも肉（皮と脂を除く）",s:"鶏もも肉",k:"prot",t:"chick",m:9,a:"鶏肉",w:/^鶏もも肉/,need:"sasami"},
 {id:"butahiki",n:"豚ひき肉（赤身）",s:"豚ひき肉",k:"prot",t:"mince",m:9,a:"豚肉",w:/^豚ひき肉/},
 {id:"gyuhiki",n:"牛ひき肉（赤身）",s:"牛ひき肉",k:"prot",t:"mince",m:9,a:"牛肉",fe:1},
 {id:"sawara",n:"さわら",k:"prot",t:"fish",m:9,w:/^さわら/},
 {id:"aji",n:"あじ",k:"prot",t:"fish",m:9,w:/^あじ$/},
 {id:"buri",n:"ぶり",k:"prot",t:"fish",m:9,w:/^ぶり$/},
 {id:"saba",n:"さば",k:"prot",t:"fish",m:9,a:"さば",w:/^さば$/},
 {id:"ninjin",n:"にんじん",k:"veg",c:"root",m:5,w:/^人参$/,shop:"人参"},
 {id:"satsuma",n:"さつまいも",k:"veg",c:"imo",m:5,w:/^さつまいも$/},
 {id:"hakusai",n:"白菜",k:"veg",c:"leaf",m:6,w:/^白菜$/},
 {id:"kabocha",n:"かぼちゃ",k:"veg",c:"imo",m:5,w:/^かぼちゃ$/},
 {id:"horen",n:"ほうれん草",k:"veg",c:"green",m:6,w:/^ほうれん草$/,fe:1},
 {id:"daikon",n:"大根",k:"veg",c:"root",m:6,w:/^大根$/},
 {id:"tomato",n:"トマト",k:"veg",c:"tomato",m:6,w:/^トマト$/},
 {id:"brocco",n:"ブロッコリー",k:"veg",c:"broc",m:6,w:/^ブロッコリー$/},
 {id:"tamanegi",n:"玉ねぎ",k:"veg",c:"root",m:6,w:/^(新)?玉ねぎ$/},
 {id:"cabbage",n:"キャベツ",k:"veg",c:"leaf",m:6,w:/^(春)?キャベツ$/},
 {id:"kabu",n:"かぶ",k:"veg",c:"root",m:6,w:/^かぶ$/},
 {id:"komatsuna",n:"小松菜",k:"veg",c:"green",m:6,w:/^小松菜$/,fe:1},
 {id:"jaga",n:"じゃがいも",k:"veg",c:"imo",m:6,w:/^(じゃがいも|新じゃが)$/},
 {id:"nasu",n:"なす",k:"veg",c:"nasu",m:7,w:/^なす$/},
 {id:"kyuri",n:"きゅうり",k:"veg",c:"nasu",m:7,w:/^きゅうり$/},
 {id:"satoimo",n:"里芋",k:"veg",c:"imo",m:8,w:/^里芋$/,memo:"口のまわりがかゆくなることがあるので少量から"},
 {id:"aspara",n:"アスパラガスの穂先",s:"アスパラ",k:"veg",c:"broc",m:8,w:/^アスパラ(ガス)?$/,shop:"アスパラ"},
 {id:"paprika",n:"パプリカ",k:"veg",c:"nasu",m:9,w:/^パプリカ$/},
 {id:"piman",n:"ピーマン",k:"veg",c:"nasu",m:9,w:/^ピーマン$/},
 {id:"ingen",n:"さやいんげん",k:"veg",c:"broc",m:9,w:/^さやいんげん$|^いんげん$/},
 {id:"kinoko",n:"しめじ",k:"veg",c:"leaf",m:9,w:/^しめじ$/},
 {id:"banana",n:"バナナ",k:"fruit",c:"banana",m:6,a:"バナナ"},
 {id:"apple",n:"りんご",k:"fruit",c:"apple",m:6,a:"りんご"}];
const bF=id=>B_FOOD.find(f=>f.id===id),bN=f=>f.s||f.n.replace(/（.*/,"").replace("無糖","").replace("の穂先","");
// 初めての食材をすすめる順番。野菜とたんぱく質をまぜ、鉄をとれるものを早めに
const B_NEXT="kabocha shirasu sasami horen tomato brocco white natto komatsuna daikon cabbage maguro tamanegi udon tuna kabu mune jaga banana tai apple bread cottage oat karei torihiki nasu kyuri satoimo aspara gyuhiki butahiki paprika momo kajiki sawara aji piman buri ingen kinoko saba ninjin satsuma hakusai tofu tara yolk yogurt sake somen".split(" ");

const bOn=()=>S.baby&&/^\d{4}-\d\d-\d\d$/.test(S.baby.birth);
function bAge(d){const b=fromIso(S.baby.birth);let m=(d.getFullYear()-b.getFullYear())*12+d.getMonth()-b.getMonth();if(d.getDate()<b.getDate())m--;
  let s=day(b.getFullYear(),b.getMonth()+m,b.getDate());if(s.getDate()!==b.getDate())s=day(b.getFullYear(),b.getMonth()+m+1,0);return{m,d:Math.max(0,Math.round((d-s)/864e5))}}
const bStage=d=>{const m=bAge(d).m;let s=m>=12?12:m>=9?9:7;if(S.baby.slow)s=s===12?9:7;return s};
const bState=id=>(S.baby.food[id]||{}).s||"";
const bUse=(f,m)=>bState(f.id)==="ok"&&f.m<=m;
const bKayu=()=>({10:"10倍がゆ",7:"7倍がゆ",5:"5倍がゆ",2:"軟飯",1:"やわらかめのごはん"}[S.baby.kayu]);
// 平日で、年末年始や祝日を除いた日＝小児科が開いている見込みの日だけ、初めての食材をすすめる
const bClinic=d=>{const w=d.getDay(),x=(d.getMonth()+1)*100+d.getDate();return w>0&&w<6&&!holiday(d)&&!(x>=1229||x<=103)};
function bNew(d){const m=bAge(d).m;if(m<6||m>=18||d<TODAY||!bClinic(d))return null;
  const done=Object.values(S.baby.food).some(v=>v.d===iso(TODAY)),skip=S.baby.rest===iso(TODAY);if(iso(d)===iso(TODAY)&&(done||skip))return null;
  let k=0;for(let q=TODAY;q<d;q=add(q,1))if(bClinic(q)&&!(q-TODAY===0&&(done||skip)))k++;
  const L=B_NEXT.map(bF).filter(f=>!bState(f.id)&&f.m<=m),ready=L.filter(f=>!f.need||bState(f.need)==="ok");return ready[k]||null}
// 夕食の材料のうち、離乳食に取り分けられるもの
function bTake(d){const M=menu(d),m=bAge(d).m,out=[];SLOTS.forEach(s=>{if(M[s].off)return;M[s].ing.forEach(raw=>{const full=parseIng(raw).n,n=full.replace(/（.*$/,"").trim();if(/刺身|アラ|あら|骨付き|缶/.test(full))return;
  const f=B_FOOD.find(f=>f.w&&f.w.test(n));if(f&&bUse(f,m)&&!out.some(o=>o.f===f))out.push({f,dish:M[s].title})})});return out}
const bCache=new Map();
function bMeal(d,i){const key=[iso(d),i,JSON.stringify(S.baby),JSON.stringify(S.plan[iso(d)]||0)].join("|");if(bCache.has(key))return bCache.get(key);if(bCache.size>400)bCache.clear();
  const m=bAge(d).m,st=bStage(d),N=S.baby.meals,ok=B_FOOD.filter(f=>bUse(f,m)),P=ok.filter(f=>f.k==="prot"),V=ok.filter(f=>f.k==="veg"),F=ok.filter(f=>f.k==="fruit"),T=ok.filter(f=>f.k==="staple"&&f.id!=="rice");
  const alt=(S.baby.alt||{})[iso(d)+"-"+i]||0,n=Math.round(d/864e5)*N+i+alt*3,used=new Set();for(let j=0;j<i;j++){const q=bMeal(d,j);[q.p,q.v1,q.v2].forEach(f=>f&&used.add(f.id))}
  const last=i===N-1&&!alt,tk=last?bTake(d):[],has=f=>tk.find(t=>t.f===f);
  const pick=(L,o,ex=[])=>{const A=L.filter(f=>!ex.includes(f));if(!A.length)return null;const R=A.map((_,j)=>A[(o+j)%A.length]),fresh=R.filter(f=>!used.has(f.id));return fresh.find(f=>has(f))||fresh[0]||R[0]};
  const p=pick(P,n);let v1,v2;
  if(p&&(p.t==="dairy"||p.t==="cottage")){const sw=[...V.filter(f=>f.c==="imo"&&f.id!=="satoimo"),...F,...V.filter(f=>f.id==="ninjin")];v1=pick(sw,n)||pick(V,n)}else v1=pick(V,n+Math.floor(n/Math.max(1,V.length)));
  v2=pick(V.filter(f=>!v1||f.c!==v1.c),n+2,[v1])||pick(V,n+2,[v1]);
  const t=T.length&&n%4===1?T[Math.floor(n/4)%T.length]:bF("rice");
  if(t.id!=="rice"&&v1&&v2&&v2.c==="imo"&&v1.c!=="imo"&&v1.k==="veg"&&!(p&&["dairy","cottage"].includes(p.t)))[v1,v2]=[v2,v1];
  const r={st,m,p,v1,v2,t,src:f=>has(f)};bCache.set(key,r);return r}

/* 下ごしらえの文 */
const bCut=(st)=>st===7?"粗くつぶすか、2mmほどに刻む":st===9?"5mm角に切る":"1cm角に切る";
function bVeg(f,st,g){const n=bN(f),q=n+g;return({
  root:`${q}は皮をむいて薄切りにし、10分ほど、指で軽くつぶれるまでゆでて${bCut(st)}。`,
  imo:`${q}は皮を厚めにむいて薄切りにし、${f.id==="satsuma"||f.id==="jaga"?"水に5分さらしてから":""}10分ほど、すっとつぶれるまでゆでる。${st===7?"つぶして、ゆで汁か湯でのばす":bCut(st)}。`,
  leaf:`${q}は${f.id==="kinoko"?"石づきを取り":"芯を除いてやわらかい葉を使い"}、8分ほどくたくたにゆでて${st===7?"細かく刻む":st===9?"5mmほどに刻む":"1cmほどに刻む"}。`,
  green:`${q}は葉先だけを3分ゆで、水に5分さらして絞り、${st===7?"細かく刻んですりつぶす":st===9?"5mmほどに刻む":"1cmほどに刻む"}。`,
  tomato:`${q}は皮と種を取り除き、${st===7?"細かく刻む":bCut(st)}。`,
  broc:`${q}は${f.id==="ingen"?"筋を取り":"やわらかい穂先を使い"}、6分ほどゆでて${st===7?"細かく刻む":st===9?"5mmほどに刻む":"1cmほどに刻む"}。`,
  nasu:`${q}は皮${f.id==="paprika"||f.id==="piman"||f.id==="kyuri"?"と種":""}を除いて薄切りにし、6分ほどゆでて${st===7?"細かく刻む":bCut(st)}。`,
  banana:`${q}は${st===7?"フォークでなめらかにつぶす":bCut(st)}。`,
  apple:`${q}は皮をむいて${st===7?"すりおろし":"薄切りにし"}、水大さじ1と一緒に弱火で${st===7?3:6}分、火を通す${st===7?"":"。"+bCut(st)}。`})[f.c]}
function bProt(f,st,A,egg){const n=bN(f);return({
  tofu:`豆腐${A.tofu}は2分ゆで、${st===7?"粗くつぶす":bCut(st)}。`,
  fish:`${n}${A.fish}は5分ゆでて中まで火を通し、皮と骨を指でさわって取り除き、${st===7?"細かくほぐす":st===9?"5mmほどにほぐす":"1cmほどにほぐす"}。`,
  yolk:egg?`卵は沸騰してから20分ゆでる。全卵（${A.egg}）を${st===7?"細かく刻む":"刻む"}。`:`卵は沸騰してから20分ゆで、すぐに黄身だけを取り出す。卵黄（${A.yolk}）を湯で溶きのばす。`,
  dairy:`無糖ヨーグルト${A.dairy}を器に出し、冷たすぎないよう少し室温におく。`,
  cottage:`カッテージチーズ${st===7?"10〜15g":st===9?"15〜20g":"20g"}を用意する。`,
  shirasu:`しらす${st===7?"10g":"15g"}は熱湯で2分ゆでて塩を抜き、${st===7?"細かく刻む":"粗く刻む"}。`,
  chick:`${n}${A.fish}は${f.id==="sasami"?"筋":"皮と脂"}を除いて薄くそぎ、片栗粉を薄くまぶして5分、中まで白くなるまでゆでる。${st===7?"すりつぶすように細かくほぐす":st===9?"5mmほどに刻む":"1cmほどに刻む"}。`,
  mince:`${n}${A.fish}は水大さじ2でほぐしてから弱火にかけ、混ぜながら4分、赤いところがなくなるまで火を通す。`,
  natto:`納豆${st===7?"10〜15g":"20g"}は熱湯をかけてぬめりを取り、細かく刻む。たれは使わない。`,
  tuna:`ツナ水煮${A.fish}は汁気をきり、細かくほぐす。`})[f.t]}
const bPlain=s=>s.replace(/[\d〜]+g/,"");
function bStaple(t,v2,st,A,vg){const k=bKayu(),mix=v2?`${bN(v2)}を混ぜる`:"";return({
  rice:[`${k}${A.rice}を温め、${mix||"なめらかに混ぜる"}。冷凍したものは湯気が出るまで加熱する。`],
  somen:[`そうめん${st===7?"10g":st===9?"15g":"20g"}は1cmほどに折り、表示の倍の時間やわらかくゆでて、水でよく洗って塩を抜く。`,`だし汁100mlでそうめん${v2?"と"+bN(v2):""}を2分煮る。`],
  udon:[`ゆでうどん${st===7?"35〜50g":"60〜70g"}は${st===7?"5mmほどに刻み":"1〜2cmに切り"}、だし汁150mlで5分、くたくたに煮る。${v2?bN(v2)+"を加える。":""}`],
  bread:[`食パン（8枚切り・耳を除く）${st===7?"1/3〜1/2枚":"1/2〜1枚"}を小さくちぎり、湯か育児用ミルク80mlで2分煮る。${v2?bN(v2)+"を添える。":""}`],
  oat:[`オートミール大さじ${st===7?2:3}を水100mlで3分煮て、ふたをして2分蒸らす。${mix?mix+"。":""}`]})[t.id]}
function bDish(q){const{p,v1,v2,t,st}=q,A=B_AMT[st],egg=p&&p.id==="yolk"&&bState("white")==="ok",P=p?(p.id==="yolk"?(egg?"卵":"黄身"):bN(p)):"",V=v1?bN(v1):"";
  const okazu=!p?(V?V+"のとろとろ煮":""):!V?P+"のとろみ煮":p.t==="dairy"?`${V}のヨーグルトあえ`:p.t==="cottage"?`${V}のチーズあえ`:p.t==="yolk"?`${V}の${P}あえ`:p.t==="natto"?`${V}の納豆あえ`:p.t==="tofu"?`豆腐と${V}の${st===7?"とろみあん":"くず煮"}`:`${P}と${V}の${st===7?"とろとろ煮":st===9?"やわらか煮":"煮もの"}`;
  const stp=t.id==="rice"?(v2?bN(v2)+"入り ":"")+bKayu():t.id==="bread"?(v2?bN(v2)+"の":"")+"パンがゆ":t.id==="oat"?(v2?bN(v2)+"の":"")+"オートミールがゆ":(v2?bN(v2)+"の":"")+(st===7?"くたくた":"煮込み")+t.n;
  const vg=A.veg,steps=[];[v2,v1].forEach(f=>{if(f)steps.push(bVeg(f,st,vg))});if(p)steps.push(bProt(p,st,A,egg));steps.push(...bStaple(t,v2,st,A));
  if(p||v1){const mixOnly=p&&["dairy","cottage","yolk","natto"].includes(p.t);
    steps.push(mixOnly?`${V?V+"と":""}${P}をあえる。${p.t==="yolk"&&!egg?"ぱさつくときは湯かだし汁でのばす。":""}`:`だし汁（食塩を加えていないもの）大さじ4で${[P,V].filter(Boolean).join("と")}を2分煮、水溶き片栗粉でとろみをつけて、もうひと煮立ちさせる。`)}
  steps.push("人肌まで冷ましてから食べさせる。");
  const ing=[[t.id==="rice"?bKayu():t.n,t.id==="rice"?A.rice:({somen:st===7?"10g":st===9?"15g":"20g",udon:st===7?"35〜50g":"60〜70g",bread:st===7?"1/3〜1/2枚":"1/2〜1枚",oat:"大さじ"+(st===7?2:3)})[t.id]]];
  [v1,v2].forEach(f=>f&&ing.push([bN(f),vg]));if(p)ing.push([p.id==="yolk"?(egg?"卵":"卵黄"):bN(p),p.id==="yolk"?(egg?A.egg:A.yolk):p.t==="tofu"?A.tofu:p.t==="dairy"?A.dairy:p.t==="cottage"?(st===7?"10〜15g":st===9?"15〜20g":"20g"):p.t==="shirasu"?(st===7?"10g":"15g"):p.t==="natto"?(st===7?"10〜15g":"20g"):A.fish]);
  return{stp,okazu,steps,ing}}
const B_NAME=["1回目","2回目","3回目"];

/* ── 画面 ── */
// 料理名は「の」「と」「入り」の後ろでだけ改行させる
const bBr=t=>esc(t).replace(/の|と(?!ろ)|入り ?/g,m=>m+"<wbr>");
const bShown=d=>{if(!bOn())return false;const m=bAge(d).m;return m>=7&&m<19};
function bStrip(d){if(!bShown(d))return"";const f=bNew(d);
  return`<div class="bstrip"><span class="bs-h">離乳食</span>${Array.from({length:S.baby.meals},(_,i)=>{const x=bDish(bMeal(d,i));return`<button data-bgo="b-${i}"><small>${B_NAME[i]}</small><span>${bBr(x.okazu||x.stp)}</span></button>`}).join("")}${f?`<button data-bgo="b-new"><small>初めて</small><span>${esc(bN(f))}を<wbr>1さじ</span></button>`:""}</div>`}
function bFoods(setup){const G=[["主食","staple"],["たんぱく質","prot"],["野菜・いも","veg"],["果物","fruit"]],m=setup?9:Math.max(9,bAge(TODAY).m);
  return G.map(([t,k])=>`<p class="lbl">${t}</p><div class="pick foods">${B_FOOD.filter(f=>(f.k===k||(k==="prot"&&f.k==="other"))&&f.m<=m).map(f=>{const s=setup?(bDraft[f.id]?"ok":""):bState(f.id);return`<button data-food="${f.id}" class="f-${s||"no"}" aria-label="${esc(f.n)}：${s==="ok"?"食べた":s==="ng"?"お休み中":"まだ"}">${esc(f.n)}</button>`}).join("")}</div>`).join("")}
let bDraft={rice:1},bBirth="",bView="menu";
function renderBaby(){const el=$("v-baby");$("app").className=bOn()?tone(cur):"";
  if(!bOn()){el.innerHTML=`<div class="head"><div class="w"><h2 class="bt">離乳食をはじめる</h2><p class="note">生年月日と記録はこの端末に保存され、サイトには載りません。</p>${SH?"":'<p><button class="link" data-bj="b-share">家族がもう使っているときは、共有用URLでつなぐ</button></p>'}</div></div><div class="w bpad"><label class="lbl" for="bBirth" style="display:block">生年月日</label><input class="field" type="date" id="bBirth" value="${bBirth}" max="${iso(TODAY)}" style="max-width:260px"><p class="lbl" style="margin-top:22px">おかゆの固さ</p><div class="pick" id="bk0">${[10,7,5,2].map(k=>`<button data-k0="${k}" aria-pressed="${(bDraft.k||7)===k}">${{10:"10倍がゆ",7:"7倍がゆ",5:"5倍がゆ",2:"軟飯"}[k]}</button>`).join("")}</div><h3 class="bh">もう食べたもの</h3><p class="note">食べて問題がなかったものを押してください。献立には、ここで選んだものだけを使います。</p>${bFoods(1)}<p style="margin-top:22px"><button class="btn main" id="bStart">この内容ではじめる</button></p>${shPanel()}</div>`;return}
  const a=bAge(cur),st=bStage(cur),I=B_STAGE[st],B=S.baby,ok=bShown(cur);
  const tabs=`<div class="btabs" role="tablist">${[["menu","献立"],["stock","冷凍ストック"],["foods","食べたもの"],["care","注意・設定"]].map(([k,n])=>`<button role="tab" data-bv="${k}" aria-selected="${bView===k}">${n}</button>`).join("")}</div>`;
  const nav=`<div class="mon"><button class="btn" data-bd="-1" aria-label="前の日">‹</button><h2><small>${iso(cur)===iso(TODAY)?"今日　":""}${a.m}か月${a.d}日</small>${mdw(cur)}</h2><button class="btn" data-bd="1" aria-label="次の日">›</button></div>${iso(cur)!==iso(TODAY)?'<p style="text-align:center"><button class="link" data-bd="0">今日に戻る</button></p>':""}`;
  if(bView==="foods"){el.innerHTML=tabs+`<div class="w bpad bsheet"><h3 class="bh">食べたものの記録</h3><p class="note">押すたびに「まだ → 食べた → お休み中」と変わります。食べたものだけを献立に使い、お休み中のものは出しません。</p><p class="legend"><span class="f-ok">食べた</span><span class="f-ng">お休み中</span><span class="f-no">まだ</span></p>${bFoods()}</div>`;return}
  if(bView==="care"){el.innerHTML=tabs+`<div class="w bpad bsheet">${bCare()}${bSettings()}${shPanel()}</div>`;return}
  if(!ok){el.innerHTML=tabs+`<div class="head"><div class="w">${nav}</div></div><div class="w bpad bsheet"><p>${a.m<7?"ここの献立は、1日2回食になる生後7か月ごろから使えます。それまでは、なめらかにすりつぶしたおかゆを1さじずつ、様子を見ながら進めてください。":"1歳半をすぎたら、大人の献立を薄味・小さめにして一緒に食べられます。丸いものや固い豆・ナッツは、引き続き避けてください。"}</p></div>`;return}
  if(bView==="stock"){el.innerHTML=tabs+`<div class="w bpad bsheet">${bStock()}</div>`;return}
  const nf=bNew(cur),tk=bTake(cur),recent=f=>{const r=B.food[f.id];return r&&r.d&&(TODAY-fromIso(r.d))/864e5<14};
  const tips=[];if(a.m>=8&&B.kayu>=7&&st===7)tips.push("おかゆは5倍がゆ（全がゆ）も試せるころです。「注意・設定」で変えられます。");if(a.m>=9&&B.meals===2)tips.push("9か月ごろからは3回食へ進む時期です。2回分をしっかり食べられていたら、「注意・設定」で3回に変えてください。");if(st>=9&&B.kayu>=5)tips.push("後期は、5倍がゆから軟飯へ少しずつ進めます。");
  const meals=Array.from({length:B.meals},(_,i)=>{const q=bMeal(cur,i),x=bDish(q),src=[q.p,q.v1,q.v2].filter(f=>f&&q.src(f)).map(f=>[f,q.src(f).dish]),low=[q.p,q.v1,q.v2,q.t].filter(f=>f&&recent(f));
    return`<article class="rc" id="b-${i}" data-t="離乳食${B_NAME[i]}"><span class="rl">${B_NAME[i]}</span><h3 class="t">${esc(x.stp)}${x.okazu?`<br>${esc(x.okazu)}`:""}</h3>
    ${src.length?`<p class="tip" style="margin-top:8px">夕食の材料から取り分けられます。${src.map(([f,dd])=>`${esc(bN(f))}は「${esc(dd)}」から`).join("、")}。油や調味料を使う前に分けてください。</p>`:""}
    <h4>1回分の目安</h4><ul class="ing">${x.ing.map(([n,g])=>`<li><span>${esc(n)}</span><span>${esc(g)}</span></li>`).join("")}</ul><h4>作り方</h4><p class="note" style="margin-bottom:8px">「冷凍ストック」の下ごしらえが済んでいれば、湯気が出るまで温めて混ぜるだけです。${q.p&&q.p.t==="fish"?"魚は、市販の離乳食用ペーストでもかまいません。":""}</p><ol class="how">${x.steps.map((s,j)=>`<li><span class="no">${j+1}</span><span>${stepHTML(s)}</span></li>`).join("")}</ol>
    ${low.length?`<p class="warn" style="font-weight:400">${low.map(f=>esc(bN(f))).join("と")}は食べ始めたばかりです。目安量まで一度に増やさず、前回より少し多いくらいにします。</p>`:""}<div class="line"><button class="btn small" data-balt="${i}">別の組み合わせにする</button></div></article>`}).join("");
  const newC=nf?`<article class="rc" id="b-new"><span class="rl">初めての食材</span><h3 class="t">${esc(nf.n)}を1さじ</h3><p>${iso(cur)===iso(TODAY)?"体調がよければ、":""}1回目の食事で、離乳食用スプーン1さじだけ試します。${nf.id==="white"?"沸騰してから20分ゆでた白身を細かく刻み、ごく少量から。":nf.k==="prot"?esc(bPlain(bProt(nf,st,{...B_AMT[st],yolk:"ごく少量"},0))):nf.k==="staple"?"やわらかく煮て、細かく刻みます。":esc(bPlain(bVeg(nf,st,"")))}</p>${nf.a?`<p class="tip">${esc(nf.a)}は、アレルギー表示の対象になっている食材です。食べたあと2時間ほどは、いつもより様子をよく見てください。</p>`:""}${nf.memo?`<p class="note">${esc(nf.memo)}。</p>`:""}
    ${iso(cur)===iso(TODAY)?`<div class="line"><button class="btn small main" data-bok="${nf.id}">食べて問題なかった</button><button class="btn small" data-bng="${nf.id}">気になる様子があった</button><button class="btn small" data-brest>今日はやめておく</button></div>`:""}</article>`:"";
  const kj=t=>t.replace(/入り /,"入り").replace(/10倍/,"十倍").replace(/7倍/,"七倍").replace(/5倍/,"五倍"),big=B.meals<3;
  const hero=`<div class="bhero"><div class="head"><div class="w">${nav}</div></div><div class="shina bshina">${Array.from({length:B.meals},(_,i)=>{const x=bDish(bMeal(cur,i)),t=x.okazu||x.stp;return`<button class="${big?"main":""}" data-bj="b-${i}" aria-label="${B_NAME[i]} ${esc(t)}と${esc(x.stp)}の作り方へ"><span class="role">${B_NAME[i]}</span><span class="pair"><span class="name" style="font-size:${big?Math.min(27,nameSize(t,"main")):nameSize(t,"side")}px">${bBr(t)}</span>${x.okazu?`<span class="name sub">${bBr(kj(x.stp))}</span>`:""}</span></button>`}).join("")}</div>
  ${nf?`<button class="bnew" data-bj="b-new"><b>初めての食材</b><span>${esc(bN(nf))}を1さじ</span></button>`:""}
  <div class="act"><button class="btn main" data-bj="b-0">作り方を見る</button><button class="btn" data-bv="stock">冷凍ストック</button></div><p class="bst">${I.n}の固さ：${I.s}</p></div>`;
  const take=tk.length?`<div class="btake"><h3 class="bh">夕食から取り分ける</h3><p class="note">油や調味料を使う前に、使う分だけ先に分けます。生の肉や魚に触れる前の、清潔なまな板と包丁で。</p><ul class="blist">${tk.map(t=>`<li><b>${esc(bN(t.f))}</b><span>${esc(t.dish)}</span></li>`).join("")}</ul></div>`:"";
  el.innerHTML=tabs+`<div class="bwrap">${hero}<div class="cooking">${tips.map(t=>`<p class="tip" style="margin:0 0 10px">${t}</p>`).join("")}${meals}${newC}${take}</div></div>`}
function bStock(){const need=new Map();let kay=0;for(let i=0;i<7;i++){const d=add(cur,i),m=bAge(d).m;if(m>=19)break;for(let j=0;j<S.baby.meals;j++){const q=bMeal(d,j);if(q.t.id==="rice")kay++;[q.v1,q.v2,q.p].forEach(f=>{if(f&&!["dairy","tofu","yolk","cottage"].includes(f.t)&&f.c!=="banana"&&f.c!=="tomato"&&!(q.src(f)))need.set(f,(need.get(f)||0)+1)})}}
  const g=B_AMT[bStage(cur)].g,k=S.baby.kayu,w={10:900,7:630,5:450,2:225,1:120}[k],per={rice:65,9:85}[bStage(cur)===7?"rice":9];
  return`<h3 class="bh" id="b-stock">1週間分の冷凍ストック</h3><p class="note">${md(cur)}から7日間で使う分です。火を通してつぶすか刻み、よく冷ましてから1回分ずつ凍らせます。1週間を目安に使い切り、解かしたものは凍らせ直しません。使うときは湯気が出るまで加熱して、人肌に冷まします。</p>
  <ul class="blist"><li><b>${bKayu()}</b><span>約${per}gずつ${kay}回分</span></li>${[...need].sort((a,b)=>(a[0].k==="prot")-(b[0].k==="prot")||b[1]-a[1]).map(([f,n])=>`<li><b>${esc(bN(f))}</b><span>約${g}gずつ${n}回分</span></li>`).join("")}</ul>
  <div class="tip"><b>${bKayu()}の作り方</b><br>米1/2合（90ml）を洗い、水${w}mlに30分つける。${k>=5?"厚手の鍋で煮立て、弱火にしてふたを少しずらし、50分炊く。火を止めて10分蒸らし、"+(bStage(cur)===7?"粒を軽くつぶす。":"そのまま使う。"):"炊飯器で普通に炊く。"}</div>`}
function bCare(){return`<h3 class="bh">気をつけること</h3><ul class="care"><li><b>はちみつは1歳まで厳禁</b>です。はちみつ入りのパンやお菓子、飲み物も与えません。加熱しても安全にはなりません。</li><li>卵・肉・魚は中まで火を通します。刺身や半熟卵は使いません。</li><li>牛乳は、飲み物としては1歳から。それまでは料理に少し使う程度にします。</li><li>ミニトマトやぶどうは丸ごと出しません。もち、固い豆、ナッツは使いません。</li><li>味つけは不要です。8か月ごろからも、風味づけ程度にします。</li><li>初めての食材は1日1種類、1さじから。体調のよい平日の午前中に試します。</li></ul>
  <p class="warn"><b>食べたあとに、息苦しそう、ぐったりしている、何度も吐く、顔色が悪いときは、すぐに119番へ。</b><br><span style="font-weight:400">じんましんや赤み、口のまわりの腫れ、下痢などのときは、食べたもの・量・出るまでの時間を控え、写真を撮って小児科へ。自己判断で続けたり、食材を長く抜いたりしないでください。</span></p>
  <p class="note" style="margin-top:10px">量と時期は目安です。食べ具合や体重の増え方に合わせて調整し、心配なときは小児科や区役所の栄養相談へ。<br>参考：<a href="https://www.city.hino.lg.jp/_res/projects/default_project/_page_/001/030/779/r8step2.pdf">日野市 離乳食講座ステップ2</a>、<a href="https://www.city.mitaka.lg.jp/c_service/081/attached/attach_81767_1.pdf">三鷹市 離乳食講習会ステップ2</a>（厚生労働省「授乳・離乳の支援ガイド」に基づく資料）</p>`}
function bSettings(){const B=S.baby;return`<h3 class="bh">離乳食の設定</h3><p class="lbl">1日の回数</p><div class="pick">${[2,3].map(n=>`<button data-bset="meals:${n}" aria-pressed="${B.meals===n}">${n}回</button>`).join("")}</div><p class="lbl">おかゆの固さ</p><div class="pick">${[10,7,5,2,1].map(k=>`<button data-bset="kayu:${k}" aria-pressed="${B.kayu===k}">${{10:"10倍がゆ",7:"7倍がゆ",5:"5倍がゆ",2:"軟飯",1:"ごはん"}[k]}</button>`).join("")}</div><p class="lbl">固さと量の進め方</p><div class="pick"><button data-bset="slow:0" aria-pressed="${!B.slow}">月齢どおり</button><button data-bset="slow:1" aria-pressed="${!!B.slow}">1段階ゆっくり</button></div><p class="lbl">買い物リスト</p><div class="pick"><button data-bset="shop:1" aria-pressed="${!!B.shop}">離乳食の分も入れる</button><button data-bset="shop:0" aria-pressed="${!B.shop}">入れない</button></div><label class="lbl" for="bEdit" style="display:block">生年月日</label><input class="field" type="date" id="bEdit" value="${B.birth}" max="${iso(TODAY)}" style="max-width:260px">`}
// 買い物リストに足す分
function bShop(d){if(!bOn()||!S.baby.shop)return[];const m=bAge(d).m;if(m<7||m>=19)return[];const st=bStage(d),A=B_AMT[st],out=[];for(let i=0;i<S.baby.meals;i++){const q=bMeal(d,i);[q.v1,q.v2,q.p,q.t].forEach(f=>{if(!f||f.id==="rice"||q.src(f))return;const x={tofu:"40g",dairy:"60g",yolk:"1個"}[f.t]||(f.k==="staple"?{somen:"10g",udon:"50g",bread:"1/2枚",oat:""}[f.id]:A.g+"g");out.push({n:f.shop||(f.id==="maguro"?"まぐろ赤身":f.n.replace(/（(皮|赤身).*/,"")),q:x,i})})}
  const f=bNew(d);if(f)out.push({n:f.id==="white"?"卵":f.shop||f.n.replace(/（(皮|赤身).*/,""),q:"",i:9});return out}
function bInit(){
  const el=$("v-baby");
  el.addEventListener("click",e=>{if(e.target.closest("[data-tm]")){recipeAct(e);return}const b=e.target.closest("button");if(!b)return;const D=b.dataset,y=scrollY,B=S.baby;if(D.sh){shAct(D.sh);return}const redraw=()=>{renderBaby();scrollTo(0,y)};
    if(D.food&&!bOn()){bBirth=$("bBirth").value;bDraft[D.food]=bDraft[D.food]?0:1;redraw();return}
    if(D.k0){bBirth=$("bBirth").value;bDraft.k=+D.k0;redraw();return}
    if(b.id==="bStart"){const v=$("bBirth").value;if(!/^\d{4}-\d\d-\d\d$/.test(v)||fromIso(v)>TODAY){toast("生年月日を入れてください");$("bBirth").focus();return}
      const food={};B_FOOD.forEach(f=>{if(bDraft[f.id])food[f.id]={s:"ok"}});S.baby={birth:v,food,kayu:bDraft.k||7,meals:2,slow:0,shop:1,alt:{}};save();cur=TODAY;renderBaby();scrollTo(0,0);toast("離乳食の献立ができました");return}
    if(!bOn()&&D.bj){jump(D.bj);return}
    if(!bOn())return;
    if(D.bv){bView=D.bv;renderBaby();scrollTo(0,0);return}
    if(D.bj){jump(D.bj);return}
    if(D.bd!=null){cur=+D.bd?add(cur,+D.bd):TODAY;renderBaby();scrollTo(0,0)}
    else if(D.food){const s=bState(D.food),old=B.food[D.food],id=D.food;if(!s)B.food[id]={s:"ok",d:iso(TODAY)};else if(s==="ok")B.food[id]={...old,s:"ng"};else delete B.food[id];save();redraw();toast(bN(bF(id))+"を「"+({ok:"食べた",ng:"お休み中"}[bState(id)]||"まだ")+"」にしました",()=>{if(old)B.food[id]=old;else delete B.food[id];save();refresh()})}
    else if(D.bok){B.food[D.bok]={s:"ok",d:iso(TODAY)};save();redraw();toast(bN(bF(D.bok))+"を記録しました。次から献立に使います")}
    else if(D.bng){const f=bF(D.bng);B.food[f.id]={s:"ng",d:iso(TODAY)};save();renderBaby();openSheet(bN(f)+"をお休みにしました",`<p class="warn">息苦しそう、ぐったりしている、何度も吐く、顔色が悪いときは、すぐに119番へ。</p><h3 class="bh">それ以外の症状のとき</h3><ul class="care"><li>これ以上は食べさせず、様子を見ます。</li><li>食べたもの、量、症状が出るまでの時間を控えます。</li><li>肌の症状は写真に撮ります。</li><li>小児科に相談します。次に食べてよいかも、そこで確認してください。</li></ul><p class="note" style="margin-top:12px">${esc(bN(f))}は献立に出なくなりました。再開するときは「食べたものの記録」で戻せます。</p>`,1)}
    else if("brest"in D){B.rest=iso(TODAY);save();redraw();toast("今日の初めての食材はお休みにしました")}
    else if(D.balt!=null){B.alt=B.alt||{};const k=iso(cur)+"-"+D.balt;B.alt[k]=(B.alt[k]||0)+1;const lim=iso(add(TODAY,-7));Object.keys(B.alt).forEach(z=>{if(z.slice(0,10)<lim)delete B.alt[z]});save();redraw()}
    else if(D.bset){const[k,v]=D.bset.split(":");B[k]=+v;save();redraw()}});
  el.addEventListener("change",e=>{if(e.target.id==="bEdit"){const v=e.target.value;if(/^\d{4}-\d\d-\d\d$/.test(v)&&fromIso(v)<=TODAY){S.baby.birth=v;save();renderBaby()}}});
}
// 取り出した記録を読み込むとき、離乳食の記録も形を確かめて足し合わせる
function bRestore(j){if(!j||typeof j!=="object"||!/^\d{4}-\d\d-\d\d$/.test(j.birth))return;const cur0=bOn()?S.baby:{birth:j.birth,food:{},kayu:7,meals:2,slow:0,shop:1,alt:{}};
  if(!bOn()){if([10,7,5,2,1].includes(j.kayu))cur0.kayu=j.kayu;if([2,3].includes(j.meals))cur0.meals=j.meals;cur0.slow=j.slow?1:0;cur0.shop=j.shop===0?0:1}
  Object.entries(j.food||{}).forEach(([id,v])=>{if(!bF(id)||!v||!["ok","ng"].includes(v.s))return;const o=cur0.food[id];if(!o||v.s==="ng")cur0.food[id]={s:v.s,...(/^\d{4}-\d\d-\d\d$/.test(v.d)?{d:v.d}:{})}});S.baby=cur0}

/* ── 夫婦の共有 ──
   記録は、本人のGoogleアカウントに置いた小さなスクリプト（SH_CODE）を通して合わせる。
   このサイトには、URLも記録も書かない。項目ごとに「いつ変えたか」を持ち、新しいほうを採用する。 */
const SH_KEY="yushoku_share",SH_CODE="// 夕食ごよみ：夫婦の記録を合わせるための小さな置き場所\n// 自分のGoogleアカウントの中（このスクリプトの保存領域）にだけ保存します。\n// メールやドライブなど、ほかのデータには触れません。\nfunction doPost(e) {\n  const lock = LockService.getScriptLock();\n  lock.waitLock(20000);\n  try {\n    const box = PropertiesService.getScriptProperties();\n    const saved = box.getProperties(), sent = JSON.parse(e.postData.contents).v || {};\n    const now = Date.now(), old = new Date(now - 60 * 864e5).toISOString().slice(0, 10);\n    const all = {}, put = {};\n    Object.keys(saved).forEach(function (k) {\n      const m = k.match(/^(?:plan|alt)\\.(\\d{4}-\\d\\d-\\d\\d)/);\n      if (m && m[1] < old) box.deleteProperty(k); else all[k] = JSON.parse(saved[k]);\n    });\n    Object.keys(sent).slice(0, 1000).forEach(function (k) {\n      const x = sent[k];\n      if (!/^[a-z]+(\\.[\\w-]{1,40})?$/.test(k) || !Array.isArray(x) || JSON.stringify(x).length > 1000) return;\n      const t = Math.min(Number(x[1]) || 0, now + 60000);\n      if (!all[k] || t > all[k][1]) { all[k] = [x[0], t]; put[k] = JSON.stringify(all[k]); }\n    });\n    if (Object.keys(put).length) box.setProperties(put);\n    return reply({ app: \"goyomi\", v: all });\n  } catch (err) {\n    return reply({ app: \"goyomi\", error: String(err) });\n  } finally {\n    lock.releaseLock();\n  }\n}\nfunction doGet() {\n  return ContentService.createTextOutput(\"準備できています。このページのURLを、夕食ごよみに貼り付けてください。\");\n}\nfunction reply(x) {\n  return ContentService.createTextOutput(JSON.stringify(x)).setMimeType(ContentService.MimeType.JSON);\n}\n";
let SH=(()=>{try{const j=JSON.parse(localStorage.getItem(SH_KEY));if(j&&j.url&&j.v)return j}catch(e){}return null})(),shBusy=false,shAgain=false,shT=null,shErr="";
const shStore=()=>{try{SH?localStorage.setItem(SH_KEY,JSON.stringify(SH)):localStorage.removeItem(SH_KEY)}catch(e){}};
const shUrl=t=>{const m=String(t).match(/https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec/);return m?m[0]:""};
const shLim=()=>iso(add(TODAY,-14)),shDate=k=>(k.match(/^(?:plan|alt)\.(\d{4}-\d\d-\d\d)/)||[])[1]||"";
const shPlan=p=>{const o={};SLOTS.forEach(s=>{if(p&&(p[s]===null||typeof p[s]==="string"))o[s]=p[s]});return Object.keys(o).length?o:null};
function shFlat(){const o={},B=S.baby,l=shLim();
  if(bOn()){["birth","kayu","meals","slow","shop","rest"].forEach(k=>{if(B[k]!=null)o[k]=B[k]});Object.entries(B.food).forEach(([k,v])=>o["food."+k]=v.d?{s:v.s,d:v.d}:{s:v.s});Object.entries(B.alt||{}).forEach(([k,v])=>{if(k.slice(0,10)>=l)o["alt."+k]=v})}
  Object.entries(S.plan).forEach(([k,v])=>{const p=shPlan(v);if(p&&k>=l)o["plan."+k]=p});return o}
function shValid(k,v){const D=/^\d{4}-\d\d-\d\d$/,[a,b]=[k.split(".")[0],k.slice(k.indexOf(".")+1)];
  if(a==="food")return!!bF(b)&&(v===null||(!!v&&["ok","ng"].includes(v.s)&&(v.d===undefined||D.test(v.d))));
  if(a==="alt")return/^\d{4}-\d\d-\d\d-[0-2]$/.test(b)&&(v===null||(Number.isInteger(v)&&v>=0&&v<1000));
  if(a==="plan")return D.test(b)&&(v===null||!!shPlan(v));
  return k==="birth"||k==="rest"?D.test(v):k==="kayu"?[10,7,5,2,1].includes(v):k==="meals"?v===2||v===3:(k==="slow"||k==="shop")&&(v===0||v===1)}
// 端末の今の状態と、前に合わせたときの状態を比べ、変わった項目に時刻をつける
function shMark(){const f=shFlat(),l=shLim(),on=bOn();new Set([...Object.keys(f),...Object.keys(SH.v)]).forEach(k=>{const dt=shDate(k);if(dt&&dt<l){delete SH.v[k];return}if(!on&&!k.startsWith("plan."))return;
  const v=k in f?f[k]:null,o=SH.v[k];if(!o&&v===null)return;if(v===null&&!/^(food|alt|plan)\./.test(k))return;if(!o||JSON.stringify(o[0])!==JSON.stringify(v))SH.v[k]=[v,Math.max(Date.now(),o?o[1]+1:0)]})}
function shPut(k,v){const i=k.indexOf("."),a=i<0?k:k.slice(0,i),b=k.slice(i+1);
  if(a==="plan"){if(v)S.plan[b]=shPlan(v);else delete S.plan[b];return}
  if(!S.baby)S.baby={birth:"",food:{},kayu:7,meals:2,slow:0,shop:1,alt:{}};const B=S.baby;
  if(a==="food"){if(v)B.food[b]=v;else delete B.food[b]}else if(a==="alt"){B.alt=B.alt||{};if(v===null)delete B.alt[b];else B.alt[b]=v}else B[a]=v}
function shMerge(all){shMark();const was=bOn(),got=[],l=shLim();Object.entries(all).forEach(([k,x])=>{if(!Array.isArray(x)||!shValid(k,x[0]))return;const dt=shDate(k);if(dt&&dt<l)return;const t=Number(x[1])||0,o=SH.v[k],v=k.startsWith("plan.")&&x[0]?shPlan(x[0]):x[0]&&x[0].s?(x[0].d?{s:x[0].s,d:x[0].d}:{s:x[0].s}):x[0];
    if(o&&o[1]>t)return;const same=o?JSON.stringify(o[0])===JSON.stringify(v):v===null;SH.v[k]=[v,t];if(!same){shPut(k,v);got.push(k)}});
  if(S.baby&&!bOn())S.baby=null;
  if(got.length){store();const a=document.activeElement;if(!$("sheet").open&&!(a&&/INPUT|TEXTAREA/.test(a.tagName))){const y=scrollY;refresh();scrollTo(0,y)}
    const f=got.filter(k=>k.startsWith("food."));if(was&&f.length)toast(f.length===1?`相手の記録：${bN(bF(f[0].slice(5)))}は「${({ok:"食べた",ng:"お休み中"})[bState(f[0].slice(5))]||"まだ"}」`:`相手の記録を反映しました（食材${f.length}件）`)}
  return got.length}
async function shSync(){if(!SH)return false;if(shBusy){shAgain=true;return false}shBusy=true;clearTimeout(shT);const me=SH;let ok=false;
  try{shMark();shStore();const c=new AbortController(),z=setTimeout(()=>c.abort(),25000);let r;try{r=await fetch(SH.url,{method:"POST",headers:{"Content-Type":"text/plain;charset=utf-8"},body:JSON.stringify({v:SH.v}),credentials:"omit",cache:"no-store",signal:c.signal})}finally{clearTimeout(z)}
    let j;try{j=JSON.parse(await r.text())}catch(e){throw"setup"}if(j.app!=="goyomi")throw"setup";if(j.error||!j.v)throw"net";
    if(SH===me){shMerge(j.v);SH.at=Date.now();shErr="";ok=true}}
  catch(e){shErr=e==="setup"?"setup":"net"}
  if(SH===me)shStore();shBusy=false;shStat();if(shAgain){shAgain=false;shSoon(300)}return ok}
const shSoon=ms=>{if(SH){clearTimeout(shT);shT=setTimeout(shSync,ms)}};
const shSaved=()=>shSoon(1200);
const shWhy=()=>shErr==="setup"?"共有の置き場所から正しい返事がありません。デプロイの「アクセスできるユーザー」が「全員」（「Googleアカウントを持つ全員」ではないほう）になっているか確かめてください。":"いまつながりません。この端末には記録できています。電波が戻ると自動で合わせます。";
function shStatHTML(){if(shErr)return`<p class="warn" style="font-weight:400">${shWhy()}</p>`;const d=SH&&SH.at?new Date(SH.at):null;return`<p class="tip" style="margin-top:8px">${d?`共有中です。${iso(d)===iso(TODAY)?"":md(d)+" "}${d.getHours()}:${String(d.getMinutes()).padStart(2,"0")}に合わせました。`:"合わせています…"}</p>`}
function shStat(){const e=$("shStat");if(e)e.innerHTML=shStatHTML()}
function shPanel(){if(SH)return`<h3 class="bh" id="b-share">夫婦で共有</h3><div id="shStat" role="status">${shStatHTML()}</div><p class="note" style="margin-top:10px">食べた記録、離乳食の設定、夕食の入れ替えが、開いたときと変えたときに自動でそろいます。</p><div class="line"><button class="btn small main" data-sh="send">相手に共有用URLを送る</button><button class="btn small" data-sh="now">今すぐ合わせる</button></div><p><button class="link" data-sh="off">この端末の共有をやめる</button></p>`;
  return`<h3 class="bh" id="b-share">夫婦で共有</h3><p class="note">2台のスマホの記録を自動でそろえます。記録は自分のGoogleアカウントの中に置かれ、このサイトには載りません。</p><label class="lbl" for="shIn" style="display:block">共有用URL</label><textarea class="field" id="shIn" rows="3" placeholder="https://script.google.com/macros/s/…/exec" autocapitalize="off" autocorrect="off" spellcheck="false"></textarea><p style="margin-top:8px"><button class="btn small main" data-sh="join">つなぐ</button></p>
  <details class="pantry"><summary>共有用URLの作り方（最初の1回、どちらか1人だけ）</summary><ol class="how shhow">${["パソコンで <b>script.google.com</b> を開き、個人のGoogleアカウントで「新しいプロジェクト」を押す。","最初から入っている文字をすべて消し、下のボタンでコピーしたコードを貼り付けて保存する。","右上の「デプロイ」から「新しいデプロイ」を選び、歯車の「種類の選択」で「ウェブアプリ」を選ぶ。","「次のユーザーとして実行」は「自分」、「アクセスできるユーザー」は「全員」にして「デプロイ」を押す。「Googleアカウントを持つ全員」ではつながりません。","表示された「ウェブアプリ」のURL（最後が /exec）をコピーし、上の欄に貼り付けて「つなぐ」を押す。"].map((t,i)=>`<li><span class="no">${i+1}</span><span>${t}</span></li>`).join("")}</ol><button class="btn small" data-sh="code">コードをコピー</button><p class="note" style="margin-top:12px">「全員」にしても、この長いURLを知っている人しか読み書きできません。URLは夫婦の間だけで使い、ほかの人には送らないでください。</p></details>`}
async function shAct(a){
  if(a==="code"){try{await navigator.clipboard.writeText(SH_CODE);toast("コードをコピーしました")}catch(e){openText(SH_CODE)}}
  else if(a==="join"){const u=shUrl($("shIn").value);if(!u){toast(/google\.com/.test($("shIn").value)?"「ウェブアプリ」のURL（最後が /exec）を貼り付けてください":"共有用URLを貼り付けてください");return}
    // つなぐ時点の記録は「古い」扱いで出し、すでに共有されている内容を優先する。お休み中だけは安全のため残す
    const f=shFlat(),v={},t=Date.now();Object.keys(f).forEach(k=>v[k]=[f[k],k.startsWith("food.")&&f[k].s==="ng"?t:0]);const had=bOn();SH={url:u,v,at:0};shErr="";if($("shIn"))$("shIn").blur();toast("つないでいます…");const ok=await shSync();
    if(!ok){const w=shWhy();SH=null;shStore();shErr="";openSheet("つなげませんでした",`<p>${w}</p><p class="note" style="margin-top:12px">この端末の記録はそのまま残っています。</p>`,1);return}
    refresh();if(!bOn())toast("つながりました。先に、記録のあるほうのスマホもつないでください");else{toast("つながりました");if(had)jump("b-share");else scrollTo(0,0)}}
  else if(a==="now"){const e=$("shStat");if(e)e.innerHTML='<p class="tip" style="margin-top:8px">合わせています…</p>';if(await shSync())toast("最新の記録に合わせました")}
  else if(a==="send")send("夕食ごよみの共有用URLです。\n離乳食の画面（使用中なら「注意・設定」）の「夫婦で共有」に、このメッセージごと貼り付けて「つなぐ」を押してください。\n"+SH.url,"共有用URLをコピーしました");
  else if(a==="off"){const keep=SH;SH=null;clearTimeout(shT);shStore();renderBaby();jump("b-share");toast("共有をやめました。記録は残っています",()=>{SH=keep;shStore();refresh();shSync()})}}
function shInit(){if(SH)shSync();document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible")shSoon(200)});addEventListener("online",()=>shSoon(500));setInterval(()=>{if(document.visibilityState==="visible")shSoon(0)},90000)}
