// Anime list, famous first (order follows the big streaming and listing sites). Aliases make search forgiving.
// Naruto and Naruto Shippuden are ONE entry on purpose. Admin can add requested titles; those are saved on the phone for now.
export type Anime = { name: string; alias?: string[] }
const A = (name: string, ...alias: string[]): Anime => ({ name, alias })
export const ANIME_LIST: Anime[] = [
  A("Naruto", "Naruto Shippuden", "Shippuden", "Boruto", "Naruto Shippuuden"), A("One Piece", "OP", "Luffy"), A("Attack on Titan", "AoT", "Shingeki no Kyojin", "SNK"),
  A("Demon Slayer", "Kimetsu no Yaiba", "KNY"), A("Jujutsu Kaisen", "JJK"), A("Dragon Ball", "Dragon Ball Z", "DBZ", "Dragon Ball Super", "DBS", "Dragon Ball GT", "Goku"),
  A("Bleach", "Bleach Thousand-Year Blood War", "TYBW"), A("My Hero Academia", "Boku no Hero Academia", "MHA", "BNHA"), A("Death Note"),
  A("Fullmetal Alchemist: Brotherhood", "FMA", "FMAB", "Fullmetal Alchemist"), A("Hunter x Hunter", "HxH", "HunterXHunter"), A("One Punch Man", "OPM"),
  A("Tokyo Ghoul"), A("Chainsaw Man", "CSM"), A("Spy x Family", "SpyxFamily", "Spy Family"), A("Solo Leveling", "Ore dake Level Up na Ken"),
  A("Sword Art Online", "SAO"), A("Fairy Tail"), A("Black Clover"), A("Haikyu!!", "Haikyuu"), A("Dr. Stone", "Dr Stone"), A("Vinland Saga"),
  A("Berserk"), A("Cowboy Bebop"), A("Neon Genesis Evangelion", "Evangelion", "NGE", "EVA"), A("Steins;Gate", "Steins Gate"), A("Code Geass"),
  A("Mob Psycho 100", "Mob Psycho"), A("Gintama"), A("Fire Force", "Enen no Shouboutai"), A("The Seven Deadly Sins", "Nanatsu no Taizai", "7DS"),
  A("Blue Lock"), A("Frieren: Beyond Journey's End", "Frieren", "Sousou no Frieren"), A("The Apothecary Diaries", "Apothecary Diaries", "Kusuriya no Hitorigoto"),
  A("Dandadan"), A("Kaiju No. 8", "Kaiju No 8"), A("Re:Zero", "Re Zero", "Rezero"), A("KonoSuba", "Konosuba"), A("Overlord"),
  A("That Time I Got Reincarnated as a Slime", "Tensura", "Slime"), A("Mushoku Tensei", "Jobless Reincarnation"), A("JoJo's Bizarre Adventure", "JoJo", "Jojos"),
  A("Your Name", "Kimi no Na wa"), A("Violet Evergarden"), A("Toradora!", "Toradora"), A("Clannad"), A("Fruits Basket"), A("Ouran High School Host Club", "Ouran"),
  A("Cardcaptor Sakura"), A("Sailor Moon"), A("Pokemon", "Pokémon"), A("Digimon"), A("Yu-Gi-Oh!", "Yugioh", "Yu Gi Oh"), A("Beyblade"), A("Inuyasha"),
  A("Rurouni Kenshin", "Samurai X"), A("Yu Yu Hakusho"), A("Saint Seiya", "Knights of the Zodiac"), A("Slam Dunk"), A("Initial D"),
  A("Classroom of the Elite", "Youkoso Jitsuryoku"), A("Horimiya"), A("Oshi no Ko", "[Oshi no Ko]"), A("Bocchi the Rock!", "Bocchi"), A("Cyberpunk: Edgerunners", "Edgerunners"),
  A("Parasyte: The Maxim", "Parasyte", "Kiseijuu"), A("The Promised Neverland", "Yakusoku no Neverland"), A("Made in Abyss"), A("Noragami"), A("Soul Eater"),
  A("Blue Exorcist", "Ao no Exorcist"), A("D.Gray-man", "D Gray man"), A("Akame ga Kill!", "Akame ga Kill"), A("Assassination Classroom", "Ansatsu Kyoushitsu"),
  A("Food Wars!", "Shokugeki no Soma", "Food Wars"), A("Kuroko's Basketball", "Kuroko no Basket"), A("Tokyo Revengers"), A("Hell's Paradise", "Jigokuraku"),
  A("Mashle: Magic and Muscles", "Mashle"), A("Black Butler", "Kuroshitsuji"), A("Bungo Stray Dogs"), A("Great Teacher Onizuka", "GTO"), A("Hajime no Ippo", "Fighting Spirit"),
  A("Baki", "Baki Hanma"), A("Kengan Ashura"), A("Record of Ragnarok", "Shuumatsu no Valkyrie"), A("Kaguya-sama: Love Is War", "Kaguya sama"),
  A("Lycoris Recoil"), A("Link Click", "Shiguang Dailiren"), A("Sakamoto Days"), A("Wind Breaker"), A("Your Lie in April", "Shigatsu wa Kimi no Uso"),
  A("A Silent Voice", "Koe no Katachi"), A("Weathering with You", "Tenki no Ko"), A("Studio Ghibli", "Spirited Away", "My Neighbor Totoro", "Princess Mononoke", "Howl's Moving Castle", "Ghibli"),
  A("Ranking of Kings", "Ousama Ranking"), A("Vivy: Fluorite Eye's Song", "Vivy"), A("Tower of God", "Kami no Tou"), A("The Rising of the Shield Hero", "Shield Hero"),
  A("No Game No Life"), A("Date A Live"), A("Highschool of the Dead", "HOTD"), A("High School DxD", "DxD"), A("Ajin: Demi-Human", "Ajin"),
  A("Gurren Lagann", "Tengen Toppa Gurren Lagann"), A("Kill la Kill"), A("FLCL", "Fooly Cooly"), A("Samurai Champloo"), A("Trigun"),
  A("Ghost in the Shell"), A("Akira"), A("Psycho-Pass", "Psycho Pass"), A("Monster"), A("Hellsing Ultimate", "Hellsing"), A("Dororo"), A("Zom 100: Bucket List of the Dead", "Zom 100"),
  A("Rascal Does Not Dream of Bunny Girl Senpai", "Bunny Girl Senpai", "Seishun Buta Yarou"), A("The Quintessential Quintuplets", "Gotoubun no Hanayome", "5-toubun"),
  A("Angel Beats!", "Angel Beats"), A("Anohana", "Anohana: The Flower We Saw That Day"), A("Death Parade"), A("Erased", "Boku dake ga Inai Machi"),
  A("Elfen Lied"), A("Great Pretender"), A("Mushishi"), A("March Comes in Like a Lion", "Sangatsu no Lion"), A("Natsume's Book of Friends", "Natsume Yuujinchou"),
  A("Little Witch Academia"), A("The Eminence in Shadow", "Kage no Jitsuryokusha"), A("86: Eighty-Six", "86", "Eighty Six"),
  A("Spice and Wolf", "Ookami to Koushinryou"), A("Madoka Magica", "Puella Magi Madoka Magica"), A("Fate/stay night", "Fate", "Fate Zero", "Fate/Zero"),
  A("Ao Ashi"), A("Shaman King"), A("Yona of the Dawn", "Akatsuki no Yona"), A("Ranma 1/2", "Ranma"), A("Lupin the Third", "Lupin III"), A("Detective Conan", "Case Closed", "Meitantei Conan"),
  A("Doraemon"), A("Crayon Shin-chan", "Shin Chan"), A("Gachiakuta"),
]
export const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
// Search by name or alias. Starts-with first, then contains; the list order (famous first) breaks ties.
export function searchIn(list: Anime[], q: string, limit = 24): Anime[] {
  const n = norm(q)
  if (!n) return list.slice(0, limit)
  const rank = (a: Anime) => { const names = [a.name, ...(a.alias ?? [])].map(norm); return names.some((x) => x === n) ? 0 : names.some((x) => x.startsWith(n)) ? 1 : names.some((x) => x.includes(n)) ? 2 : 9 }
  return list.map((a, i) => ({ a, r: rank(a), i })).filter((x) => x.r < 9).sort((x, y) => x.r - y.r || x.i - y.i).slice(0, limit).map((x) => x.a)
}
