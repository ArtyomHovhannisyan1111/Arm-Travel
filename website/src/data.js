import { repositoryPlaces } from "./repositoryPlaces.js";

const imageUrl = (file) => `${import.meta.env.BASE_URL}images/${file}`;
export const heroImageUrl = imageUrl("hero.jpg");

const featuredPlaces = [
  { id: "sevanavank", name: "Սևանավանք", region: "Գեղարքունիք", city: "Սևան", category: "Վանքեր", interests: ["Լեռներ", "Եկեղեցիներ", "Լճեր", "Բնություն", "Մշակույթ"], type: "Վանք", rating: "4.9", image: imageUrl("sevanavanq.jpg"), latitude: 40.5646, longitude: 44.9537, description: "Խաչքարերով շրջապատված միջնադարյան վանքը կանգնած է Սևանա լճի ափին՝ առաջարկելով լճի և լեռների լայն տեսարան։" },
  { id: "jermuk", name: "Ջերմուկ", region: "Վայոց Ձոր", city: "Ջերմուկ", category: "Բնություն", interests: ["Լեռներ", "Բնություն"], type: "Բնական", rating: "4.8", image: imageUrl("jermuk.jpg"), latitude: 39.8423, longitude: 45.6696, description: "Առողջարար ջրերով, ջրվեժներով և սոճուտ անտառներով հայտնի լեռնային առողջարանային քաղաք։" },
  { id: "garni", name: "Գառնու տաճար", region: "Կոտայք", city: "Գառնի", category: "Պատմական", interests: ["Մշակույթ"], type: "Տաճար", rating: "4.9", image: imageUrl("garni.jpg"), latitude: 40.1129, longitude: 44.7296, description: "Ավանդական հունահռոմեական սյունազարդ տաճարը կանգնած է Գառնիի կիրճի եզրին։" },
  { id: "dilijan", name: "Դիլիջանի անտառներ", region: "Տավուշ", city: "Դիլիջան", category: "Բնություն", interests: ["Բնություն", "Մշակույթ"], type: "Անտառ", rating: "4.8", image: imageUrl("dilijan.jpg"), latitude: 40.741, longitude: 44.866, description: "Կանաչ անտառապատ ձորեր, հանգիստ ուղիներ և հայկական ավանդական ճարտարապետության հովանավոր քաղաք։" },
  { id: "vahanavank", name: "Վահանավանք", region: "Սյունիք", city: "Կապան", category: "Պատմական", interests: ["Եկեղեցիներ", "Մշակույթ"], type: "Վանք", rating: "4.8", image: imageUrl("vahanavanq.jpg"), latitude: 39.207, longitude: 46.419, description: "10-րդ դարի վանական համալիր Սյունիքի բարձունքում՝ պատմական և բնական տեսարաններով։" },
  { id: "yerevan", name: "Երևան", region: "Երևան", city: "Երևան", category: "Քաղաքներ", interests: ["Մշակույթ"], type: "Հուշահամալիր", rating: "4.9", image: imageUrl("erevan.jpg"), latitude: 40.1792, longitude: 44.4991, description: "Հայաստանի աշխույժ մայրաքաղաքը՝ հրապարակներով, սրճարաններով, թանգարաններով և Արարատի տեսարանով։" },
  { id: "harichavank", name: "Հառիճավանք", region: "Շիրակ", city: "Հառիճ", category: "Վանքեր", interests: ["Եկեղեցիներ", "Մշակույթ"], type: "Վանք", rating: "4.7", image: imageUrl("harichavanq.jpg"), latitude: 40.605, longitude: 43.976, description: "Շիրակի դաշտում կանգնած միջնադարյան վանական համալիր՝ քարե ճարտարապետությամբ։" },
  { id: "shaqi", name: "Շաքեի ջրվեժ", region: "Սյունիք", city: "Շինուհայր", category: "Բնություն", interests: ["Բնություն"], type: "Գետ", rating: "4.8", image: imageUrl("shaqeijrvej.jpg"), latitude: 39.5524, longitude: 46.027, description: "Սյունիքի ամենահիասքանչ ջրվեժներից մեկը՝ շրջապատված կանաչ ժայռերով և բուսականությամբ։" },
  { id: "gyumri", name: "Գյումրի", region: "Շիրակ", city: "Գյումրի", category: "Քաղաքներ", interests: ["Մշակույթ"], type: "Քաղաք", rating: "4.8", image: imageUrl("gyumri.jpg"), latitude: 40.7929, longitude: 43.8465, description: "Նյութական և մշակութային ժառանգությամբ հայտնի քաղաք՝ յուրահատուկ քարե շինություններով և արվեստի կյանքով։" },
  { id: "tsitsernakaberd", name: "Ծիծեռնակաբերդ", region: "Երևան", city: "Երևան", category: "Պատմական", interests: ["Մշակույթ"], type: "Հուշահամալիր", rating: "4.9", image: imageUrl("cicernakaberd.jpg"), latitude: 40.1851, longitude: 44.4907, description: "Հայոց ցեղասպանության զոհերի հիշատակի պաշտոնական համալիր։" },
];

const featuredNames = new Set(featuredPlaces.map((place) => place.name.normalize("NFC")));
export const places = [
  ...featuredPlaces,
  ...repositoryPlaces
    .filter((place) => !featuredNames.has(place.name.normalize("NFC")))
    .map(({ imageFile, ...place }) => ({
      ...place,
      image: imageUrl(imageFile ? `places/${imageFile}` : "hero.jpg"),
    })),
];

export const categories = ["Բոլորը", "Վանքեր", "Բնություն", "Պատմական", "Քաղաքներ"];

export const tripInterests = ["Լեռներ", "Եկեղեցիներ", "Լճեր", "Բնություն", "Մշակույթ"];

export const regions = [
  "Արագածոտն",
  "Արարատ",
  "Արմավիր",
  "Գեղարքունիք",
  "Կոտայք",
  "Լոռի",
  "Շիրակ",
  "Սյունիք",
  "Տավուշ",
  "Վայոց Ձոր",
  "Երևան",
];

