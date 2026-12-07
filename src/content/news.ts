import type { PhotoId } from "@/content/photos";

/**
 * Novosti — articles supplied by the company (texts as sent, BiH ijekavian).
 * Newest first. `date` is shown only when the company gives one (ISO yyyy-mm-dd).
 */
export type NewsItem = {
  slug: string;
  title: string;
  date?: string;
  /** first paragraph, also used as the list teaser and page description */
  lede: string;
  body: string[];
  cover: PhotoId;
  gallery: PhotoId[];
};

export const NEWS: NewsItem[] = [
  {
    slug: "vlada-sbk-u-posjeti-mlinpeku",
    title: "Vlada Srednjobosanskog kantona u posjeti Mlinpeku",
    lede:
      "Predstavnici Vlade Srednjobosanskog kantona, predvođeni premijerom Tahirom Lendom, boravili su u radnoj posjeti našoj kompaniji, gdje su se upoznali sa razvojem kompanije, savremenim proizvodnim procesima, novim tehnologijama i investicijama koje su Mlinpek vratile na mjesto koje mu pripada.",
    body: [
      "Premijer Tahir Lendo istakao je da je Mlinpek primjer kompanije koja je prošla put od ruševina do potpuno modernizovanog i savremenog preduzeća, kompanije koja se danas ne bi postidjela stati rame uz rame sa proizvođačima na evropskom tržištu.",
      "Kako je istakao ministar Amir Šećibović, Mlinpek je danas na najvišem, vrhunskom nivou – savremen, moderan i organizovan sistem, uz kvalitetan i sposoban rukovodeći kadar. Posebne pohvale upućene su vlasniku kompanije, kao i našem direktoru gospodinu Rusmiru Alibegoviću, za njegove menadžerske sposobnosti i način vođenja kompanije.",
      "Mlinpek je danas primjer uspjeha u gotovo svakom segmentu poslovanja – od automatizacije i savremenizacije proizvodnih procesa, preko izgradnje novih proizvodnih pogona, do ulaganja u najmoderniju opremu i mašine.",
      "Naš direktor Rusmir Alibegović zahvalio je predstavnicima Vlade SBK na posjeti i istakao da nijedan od ovih rezultata ne bi bio moguć bez ljudi.",
      "Mladi, sposobni, odgovorni i stručni ljudi najveći su resurs Mlinpeka. Upravo su oni snaga koja svakodnevno pokreće našu proizvodnju, razvoj i nove ideje.",
      "Mlinpek je ponovo vratio slavu koju je imao početkom 90-ih godina. Danas smo ponosni što možemo reći da smo premašili proizvodnju iz tog perioda i napravili još jedan veliki iskorak u razvoju kompanije.",
      "A sve ovo ne bi bilo moguće bez povjerenja, zajedničke vizije i sinergije vlasnika i menadžmenta. Značajna ulaganja vlasničkog kapitala, na čelu sa gospodinom Stipom Frančićem, bila su temelj ovog razvoja.",
      "Upravo zahvaljujući tim ulaganjima, povjerenju u ljude i jasnoj viziji razvoja, Mlinpek je danas mnogo više od klasične prehrambene industrije. Mi smo mjesto gdje se susreću skoro sedam decenija dugo iskustvo, vrhunska tehnologija i energija naših zaposlenika. Svjesni odgovornosti koju nosi proizvodnja brašna i pekarskih proizvoda s maksimalnom profesionalnošću pratimo svaki korak, čuvajući tradiciju bosanskohercegovačkog mlinarstva i donoseći inovacije po mjeri savremenog kupca.",
    ],
    cover: "news-vlada-sbk-1",
    gallery: ["news-vlada-sbk-3", "news-vlada-sbk-6", "news-vlada-sbk-4", "news-vlada-sbk-7"],
  },
];

export const newsBySlug = (slug: string) => NEWS.find((n) => n.slug === slug);

export const formatDate = (iso?: string) =>
  iso ? new Date(`${iso}T12:00:00`).toLocaleDateString("hr-HR", { day: "numeric", month: "long", year: "numeric" }) : undefined;
