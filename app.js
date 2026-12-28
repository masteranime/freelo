'use strict';
/* Freelo v4: free giving between neighbours. All user text is escaped before it touches the page. */
const db = supabase.createClient('https://iretriyutxaddomhdjfn.supabase.co', 'sb_publishable_QuMgkiS06UlF7KL0JdUeMQ_Br7kTAKK',
 { auth: { flowType: 'pkce', persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } });
const HOME = location.origin + '/';
const VAPID = 'BIOV05DXXLaBaTXE_6cRGKOC7Dq408gVJu7GqERNBraj9peSIoEHIKcg2rpYxXLmhWf834vOcM8c0DaNnUMuu7M';

const AREAS = {
 Islamabad: ['F-5','F-6','F-7','F-8','F-10','F-11','G-5','G-6','G-7','G-8','G-9','G-10','G-11','G-13','G-14','G-15','E-7','E-11','I-8','I-9','I-10','I-14','H-8','H-13','D-12','B-17','Bahria Enclave','DHA Phase 2','PWD','Gulberg Greens','Bani Gala','Bhara Kahu','Tarlai','Soan Garden','Media Town','Rawat'],
 Rawalpindi: ['Saddar','Satellite Town','Westridge','Chaklala Scheme III','Bahria Town','DHA Phase 1','Gulraiz','Adiala Road','Peshawar Road','Murree Road','Raja Bazaar','Commercial Market','Tench Bhatta','Dhoke Kala Khan','Gulistan Colony','Askari','Lalazar','Rawat','Fauji Foundation Hospital'],
 Lahore: ['DHA','Gulberg','Johar Town','Model Town','Bahria Town','Allama Iqbal Town','Wapda Town','Township','Faisal Town','Garden Town','Cantt','Valencia','Shadman','Samanabad','Walled City','Raiwind Road'],
 Karachi: ['Clifton','DHA','Gulshan-e-Iqbal','Gulistan-e-Johar','North Nazimabad','Nazimabad','PECHS','Bahadurabad','Federal B Area','Saddar','Malir','Korangi','Scheme 33','Bahria Town','Orangi','Lyari'],
 Faisalabad: ['Peoples Colony','Madina Town','Susan Road','Gulberg','D Ground','Jinnah Colony','Satiana Road','Canal Road'],
 Multan: ['Cantt','Gulgasht','Bosan Road','New Multan','Model Town','DHA','Shah Rukn-e-Alam'],
 Peshawar: ['Hayatabad','University Town','Saddar','Gulbahar','Cantt','Warsak Road','Ring Road'],
 Quetta: ['Jinnah Town','Satellite Town','Cantt','Samungli Road','Brewery Road'],
 Hyderabad: ['Latifabad','Qasimabad','Saddar','Hirabad','Citizen Colony'],
 Gujranwala: ['Satellite Town','Model Town','DC Road','Peoples Colony','Wapda Town'],
 Sialkot: ['Cantt','Model Town','Paris Road','Ugoki'],
 Abbottabad: ['Supply','Mandian','Jinnahabad','Cantt','Nawansher'],
 'Dera Ismail Khan': ['Cantt','Circular Road','Bannu Road','Gomal University area'],
 Sargodha: [], Bahawalpur: [], Sukkur: [], Mardan: [], Gujrat: [], Sahiwal: [], Jhelum: [], Murree: [], Mirpur: [], Muzaffarabad: [], Gilgit: [], Skardu: []
};
/* every other city and big town: no fixed area list, people type their area */
'Ahmadpur East,Ahmadpur Sial,Akora Khattak,Alipur,Alpuri,Arifwala,Astore,Athmuqam,Attock,Awaran,Badin,Bagh,Bahawalnagar,Bahrain,Balakot,Bannu,Bara,Barkhan,Batkhela,Battagram,Bela,Besham,Bhakkar,Bhalwal,Bhawana,Bhera,Bhimber,Bolan,Booni,Burewala,Chak Jhumra,Chakswari,Chakwal,Chaman,Charsadda,Chaubara,Chichawatni,Chilas,Chiniot,Chishtian,Chitral,Choa Saidan Shah,Chunian,Dadu,Dadyal,Daggar,Daharki,Dalbandin,Danyor,Dargai,Darya Khan,Daska,Dassu,Depalpur,Dera Allahyar,Dera Bugti,Dera Ghazi Khan,Dera Murad Jamali,Digri,Dina,Dir,Dokri,Duki,Dunyapur,Fateh Jang,Ferozewala,Fort Abbas,Gahkuch,Gambat,Gandawah,Ghalanai,Gharo,Ghizer,Ghotki,Gojra,Gujar Khan,Gwadar,Hafizabad,Hajira,Hala,Hangu,Haripur,Harnai,Haroonabad,Hasan Abdal,Hasilpur,Hattian Bala,Haveli,Havelian,Hazro,Hub,Hunza,Isakhel,Islamkot,Jacobabad,Jahanian,Jalalpur Jattan,Jalalpur Pirwala,Jampur,Jamrud,Jamshoro,Jand,Jaranwala,Jatoi,Jauharabad,Jehangira,Jhal Magsi,Jhang,Jiwani,Kabirwala,Kahror Pakka,Kahuta,Kalam,Kalat,Kallar Kahar,Kallar Syedan,Kallur Kot,Kamalia,Kamoke,Kandhkot,Kandiaro,Karak,Karor Lal Esan,Kashmore,Kasur,Katlang,Khairpur,Khairpur Nathan Shah,Khairpur Tamewali,Khanewal,Khanpur,Khaplu,Khar,Kharan,Kharian,Kharmang,Khipro,Khushab,Khuzdar,Killa Abdullah,Killa Saifullah,Kohat,Kohlu,Kot Addu,Kot Diji,Kot Ghulam Muhammad,Kot Momin,Kot Radha Kishan,Kotli,Kotli Sattian,Kotri,Kulachi,Kunri,Lakki Marwat,Lalamusa,Lalian,Landi Kotal,Larkana,Layyah,Liaquatpur,Lodhran,Loralai,Mailsi,Malakwal,Mandi Bahauddin,Mankera,Mansehra,Mastung,Matiari,Matli,Matta,Mehar,Mian Channu,Mianwali,Minchinabad,Mingora,Mir Ali,Miranshah,Mirpur Khas,Mirpur Mathelo,Mithi,Moro,Muridke,Musakhel,Muslim Bagh,Muzaffargarh,Nagar,Nagarparkar,Nankana Sahib,Narowal,Naushahro Feroze,Nawabshah,Noorpur Thal,Nowshera,Nowshera Virkan,Nushki,Oghi,Okara,Orakzai,Ormara,Pabbi,Pakpattan,Pallandri,Panjgur,Pano Aqil,Parachinar,Pasni,Pasrur,Pattoki,Phalia,Phool Nagar,Pind Dadan Khan,Pindi Bhattian,Pindi Gheb,Piplan,Pir Mahal,Pishin,Qambar,Rahim Yar Khan,Raiwind,Rajanpur,Ratodero,Rawalakot,Renala Khurd,Rohri,Rojhan,Sadda,Sadiqabad,Safdarabad,Saidu Sharif,Sakrand,Sambrial,Samundri,Sanghar,Sangla Hill,Sanjawi,Sarai Alamgir,Sehwan,Shabqadar,Shahdadkot,Shahdadpur,Shahkot,Shahpur,Shakargarh,Sharaqpur,Sharda,Sheikhupura,Sherani,Shigar,Shikarpur,Shorkot,Shujabad,Sibi,Sillanwali,Sohawa,Sohbatpur,Sui,Sujawal,Surab,Swabi,Takht Bhai,Talagang,Talhar,Tandlianwala,Tando Adam,Tando Allahyar,Tando Jam,Tando Muhammad Khan,Tangi,Tank,Taunsa,Taxila,Thall,Thatta,Thul,Timergara,Toba Tek Singh,Topi,Torghar,Tump,Turbat,Ubauro,Umerkot,Usta Muhammad,Uthal,Vehari,Wah Cantt,Wana,Washuk,Wazirabad,Yasin,Yazman,Zafarwal,Zhob,Ziarat'.split(',').forEach(c => AREAS[c] = AREAS[c] || []);
const CITIES = Object.keys(AREAS);
/* cities close to each other (same list as private.city_groups in the database) */
const NEAR = 'Islamabad,Rawalpindi,Taxila,Wah Cantt,Hasan Abdal,Murree,Attock,Fateh Jang,Gujar Khan,Kahuta,Kallar Syedan,Haripur|Lahore,Sheikhupura,Kasur,Raiwind,Muridke,Ferozewala,Sharaqpur,Phool Nagar,Kamoke|Karachi,Hub,Thatta,Gharo|Hyderabad,Kotri,Jamshoro,Matiari,Hala,Tando Allahyar,Tando Jam,Tando Muhammad Khan|Faisalabad,Jaranwala,Samundri,Chak Jhumra,Chiniot,Jhang,Gojra,Toba Tek Singh,Sangla Hill,Shahkot,Tandlianwala|Multan,Shujabad,Khanewal,Muzaffargarh,Kabirwala,Lodhran,Jalalpur Pirwala|Peshawar,Nowshera,Charsadda,Mardan,Pabbi,Jamrud,Swabi,Akora Khattak,Jehangira,Takht Bhai,Shabqadar,Topi|Abbottabad,Haripur,Havelian,Mansehra,Balakot|Gujranwala,Kamoke,Wazirabad,Daska,Sialkot,Sambrial,Pasrur,Hafizabad,Nowshera Virkan|Gujrat,Lalamusa,Kharian,Jalalpur Jattan,Wazirabad,Mandi Bahauddin|Jhelum,Dina,Sohawa,Sarai Alamgir,Kharian,Mirpur|Sargodha,Bhalwal,Sillanwali,Shahpur,Khushab,Jauharabad,Kot Momin|Sahiwal,Okara,Chichawatni,Arifwala,Pakpattan,Depalpur,Renala Khurd|Bahawalpur,Lodhran,Ahmadpur East,Yazman,Hasilpur|Rahim Yar Khan,Sadiqabad,Khanpur,Liaquatpur|Sukkur,Rohri,Khairpur,Pano Aqil,Shikarpur,Ghotki|Larkana,Ratodero,Dokri,Qambar,Shahdadkot|Quetta,Pishin,Mastung,Ziarat|Dera Ismail Khan,Tank,Bhakkar,Kulachi,Darya Khan|Dera Ghazi Khan,Taunsa,Muzaffargarh,Kot Addu,Jampur|Mingora,Saidu Sharif,Matta,Kalam,Bahrain,Batkhela,Daggar|Muzaffarabad,Hattian Bala,Balakot|Mirpur,Dadyal,Chakswari,Bhimber,Kotli|Rawalakot,Bagh,Hajira,Pallandri|Gilgit,Danyor,Hunza,Nagar|Skardu,Shigar,Khaplu,Kharmang|Kohat,Hangu,Karak,Thall|Bannu,Lakki Marwat,Karak|Chakwal,Talagang,Kallar Kahar,Choa Saidan Shah|Mirpur Khas,Digri,Kunri,Umerkot|Nawabshah,Sakrand,Moro,Naushahro Feroze|Narowal,Shakargarh,Zafarwal,Pasrur'.split('|').map(g => g.split(','));
const nearTo = c => [...new Set(NEAR.filter(g => g.includes(c)).flat())].filter(x => x !== c);
const ALL = 'All Pakistan';
/* other names people search for */
const CITY_AKA = { Rawalpindi: 'pindi', 'Dera Ismail Khan': 'di khan dikhan', 'Dera Ghazi Khan': 'dg khan dgkhan', 'Rahim Yar Khan': 'ryk rahimyar', Mingora: 'swat', 'Saidu Sharif': 'swat', Kalam: 'swat', Nawabshah: 'shaheed benazirabad', Mithi: 'tharparkar', 'Mandi Bahauddin': 'mbdin', 'Toba Tek Singh': 'tts', Parachinar: 'kurram', Khar: 'bajaur', Timergara: 'lower dir', Dir: 'upper dir', Daggar: 'buner', Athmuqam: 'neelum', Pallandri: 'sudhnoti', Rawalakot: 'poonch', Turbat: 'kech', Dalbandin: 'chagai', Hub: 'lasbela', Uthal: 'lasbela', Attock: 'attock city campbellpur', 'Wah Cantt': 'wah cantonment', Chilas: 'diamer', Khaplu: 'ghanche', Alpuri: 'shangla', Dassu: 'kohistan', Batkhela: 'malakand', 'Miranshah': 'north waziristan', Wana: 'south waziristan', 'Landi Kotal': 'khyber', Ghalanai: 'mohmand', 'Phool Nagar': 'bhai pheru' };
const cityKey = t => t.toLowerCase().replace(/[^a-z]/g, '');
const CATS = ['Clothes','Books and study','Furniture','Electronics','Home and kitchen','Kids and toys','Sports and bikes','Plants','Building leftovers','Sealed food','Pet adoption','Free help','Other'];
const CONDS = ['New','Like new','Good','Used'];
const SLIDES = [
 { kind: 'Quran', ar: 'مَّثَلُ ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُمۡ فِي سَبِيلِ ٱللَّهِ كَمَثَلِ حَبَّةٍ أَنۢبَتَتۡ سَبۡعَ سَنَابِلَ فِي كُلِّ سُنۢبُلَةٖ مِّاْئَةُ حَبَّةٖۗ وَٱللَّهُ يُضَٰعِفُ لِمَن يَشَآءُۚ وَٱللَّهُ وَٰسِعٌ عَلِيمٌ', mean: 'Those who spend their wealth in the way of Allah are like a seed that grows seven ears, with a hundred grains in each ear. Allah multiplies it for whom He wills. Allah is All-Encompassing, All-Knowing.', ref: 'Surah Al-Baqarah 2:261' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Charity does not decrease wealth."', ref: 'Sahih Muslim 2588' },
 { kind: 'Quran', ar: 'لَن تَنَالُواْ ٱلۡبِرَّ حَتَّىٰ تُنفِقُواْ مِمَّا تُحِبُّونَۚ وَمَا تُنفِقُواْ مِن شَيۡءٖ فَإِنَّ ٱللَّهَ بِهِۦ عَلِيمٞ', mean: 'You will never reach true goodness until you give from what you love. Whatever you give, Allah knows it well.', ref: 'Surah Aal-e-Imran 3:92' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Every act of goodness is charity."', ref: 'Sahih al-Bukhari 6021, Sahih Muslim 1005' },
 { kind: 'Quran', ar: 'إِنَّمَا نُطۡعِمُكُمۡ لِوَجۡهِ ٱللَّهِ لَا نُرِيدُ مِنكُمۡ جَزَآءٗ وَلَا شُكُورًا', mean: 'We give to you only for the sake of Allah. We want no reward from you, and no thanks.', ref: 'Surah Al-Insan 76:9' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "None of you truly believes until he loves for his brother what he loves for himself."', ref: 'Sahih al-Bukhari 13, Sahih Muslim 45' },
 { kind: 'Quran', ar: 'يَـٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُواْ لَا تُبۡطِلُواْ صَدَقَٰتِكُم بِٱلۡمَنِّ وَٱلۡأَذَىٰ', mean: 'O you who believe, do not ruin your charity by reminding people of it or by hurting them.', ref: 'Surah Al-Baqarah 2:264 (beginning)' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Give gifts to one another, and you will love one another."', ref: 'Al-Adab al-Mufrad 594' },
 { kind: 'Quran', ar: 'ٱلَّذِينَ يُنفِقُونَ أَمۡوَٰلَهُم بِٱلَّيۡلِ وَٱلنَّهَارِ سِرّٗا وَعَلَانِيَةٗ فَلَهُمۡ أَجۡرُهُمۡ عِندَ رَبِّهِمۡ وَلَا خَوۡفٌ عَلَيۡهِمۡ وَلَا هُمۡ يَحۡزَنُونَ', mean: 'Those who give their wealth by night and by day, in secret and in public, will have their reward with their Lord. They will have no fear, and they will not grieve.', ref: 'Surah Al-Baqarah 2:274' },
 { kind: 'Hadith', mean: 'The Prophet Muhammad (peace be upon him) said: "Your smile in the face of your brother is charity."', ref: 'Jami at-Tirmidhi 1956' }
];

/* ---------- icons ---------- */
const P = {
 search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
 pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
 clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 plus: '<path d="M12 5v14M5 12h14"/>',
 chat: '<path d="M4 5h16v11H9l-5 4z"/>',
 box: '<path d="M3 8l9-4 9 4v9l-9 4-9-4z"/><path d="M3 8l9 4 9-4M12 12v9"/>',
 user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1-4 4-6 8-6s7 2 8 6"/>',
 back: '<path d="M15 5l-7 7 7 7"/>',
 next: '<path d="M9 5l7 7-7 7"/>',
 share: '<circle cx="18" cy="5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M8.2 10.8l7.6-4.4M8.2 13.2l7.6 4.4"/>',
 hand: '<path d="M7 11V6a1.5 1.5 0 0 1 3 0v4M10 10V4.5a1.5 1.5 0 0 1 3 0V10M13 10V6a1.5 1.5 0 0 1 3 0v6M16 9.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-2.7L4 14a1.5 1.5 0 0 1 2.4-1.7L7 13"/>',
 more: '<circle cx="12" cy="5" r="1.1"/><circle cx="12" cy="12" r="1.1"/><circle cx="12" cy="19" r="1.1"/>',
 camera: '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
 image: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.6"/><path d="m21 16-5-5-9 8"/>',
 x: '<path d="M6 6l12 12M18 6 6 18"/>',
 check: '<path d="M5 12l5 5 9-10"/>',
 shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 flag: '<path d="M5 21V4M5 4h11l-2 4 2 4H5"/>',
 heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11z"/>',
 gift: '<path d="M4 10h16v4H4zM5 14h14v7H5zM12 10v11"/><path d="M12 10c-2-4-6-5-6-2s4 2 6 2zm0 0c2-4 6-5 6-2s-4 2-6 2z"/>',
 bell: '<path d="M6 16v-5a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 block: '<circle cx="12" cy="12" r="9"/><path d="M5.6 5.6l12.8 12.8"/>',
 trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
 logout: '<path d="M10 4H5v16h5M14 8l4 4-4 4M18 12H9"/>',
 info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',
 send: '<path d="M4 12l16-8-6 16-3-6z"/><path d="M11 14l9-10"/>',
 verified: '<path d="M12 3l2.4 1.8 3-.2.9 2.9 2.4 1.8-1 2.8 1 2.8-2.4 1.8-.9 2.9-3-.2L12 21l-2.4-1.8-3 .2-.9-2.9-2.4-1.8 1-2.8-1-2.8 2.4-1.8.9-2.9 3 .2z"/><path d="M9 12l2 2 4-4"/>',
 download: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
 calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
 eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
 book: '<path d="M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1zM20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>',
 tag: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.5"/>',
 star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
 all: '<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>',
 Clothes: '<path d="M8 4l4 2 4-2 5 4-3 3-2-1v10H8V10l-2 1-3-3z"/>',
 'Books and study': '<path d="M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1zM20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>',
 Furniture: '<path d="M5 11V8a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v3M3 11h18v5H3zM5 16v3M19 16v3"/>',
 Electronics: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
 'Home and kitchen': '<path d="M4 10h16v3a6 6 0 0 1-6 6h-4a6 6 0 0 1-6-6zM2 10h2M20 10h2M9 7c0-1 1-1.5 1-3M14 7c0-1 1-1.5 1-3"/>',
 'Kids and toys': '<circle cx="12" cy="13" r="6"/><circle cx="7" cy="6.5" r="2.5"/><circle cx="17" cy="6.5" r="2.5"/><path d="M10 15c1 1 3 1 4 0"/>',
 'Sports and bikes': '<circle cx="6" cy="16" r="4"/><circle cx="18" cy="16" r="4"/><path d="M6 16l4-7h5l3 7M10 9l3 7M14 6h3"/>',
 Plants: '<path d="M12 21V11M12 11c0-4 3-7 8-7 0 5-3 7-8 7zM12 14c0-3-2-5-7-5 0 4 2 5 7 5z"/>',
 'Building leftovers': '<path d="M3 20h18M4 20v-5h7v5M13 20v-9h7v9M6 15v-4h5v4"/>',
 'Sealed food': '<path d="M6 8h12l-1 12H7zM9 8V6a3 3 0 0 1 6 0v2"/>',
 'Pet adoption': '<circle cx="6.5" cy="10.5" r="1.8"/><circle cx="17.5" cy="10.5" r="1.8"/><circle cx="10" cy="6.5" r="1.8"/><circle cx="14" cy="6.5" r="1.8"/><path d="M12 12c-3 0-5 3-5 5 0 2 2 3 5 2 3 1 5 0 5-2 0-2-2-5-5-5z"/>',
 'Free help': '<path d="M3 14l4-1 4 2h3a1.5 1.5 0 0 1 0 3h-4M3 20l5-1 6 1 7-5-2-2-5 3"/><path d="M15 10s-3-2-3-4a1.5 1.5 0 0 1 3-.5A1.5 1.5 0 0 1 18 6c0 2-3 4-3 4z"/>',
 Other: '<rect x="4" y="4" width="6" height="6" rx="1.5"/><rect x="14" y="4" width="6" height="6" rx="1.5"/><rect x="4" y="14" width="6" height="6" rx="1.5"/><rect x="14" y="14" width="6" height="6" rx="1.5"/>'
};
Object.setPrototypeOf(P, null); Object.setPrototypeOf(AREAS, null);
const ic = (n, label) => `<svg class="i${['back', 'next', 'send', 'logout'].includes(n) ? ' flip' : ''}" viewBox="0 0 24 24" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${P[n] || P.Other}</svg>`;

/* ---------- helpers ---------- */
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const app = $('#app'), dlg = $('#dlg');
const esc = s => String(s ?? '').replace(/[&<>"'`]/g, c => '&#' + c.charCodeAt(0) + ';');
const opts = (a, sel) => a.map(x => `<option value="${esc(x)}"${x === sel ? ' selected' : ''}>${esc(x)}</option>`).join('');
const PHOTO_RE = /^[0-9a-f-]{36}\/[0-9]{10,16}-[a-z0-9]{1,8}\.jpg$/;
const CHAT_RE = /^[0-9]{1,12}\/[0-9a-f-]{36}\/[0-9]{10,16}-[a-z0-9]{1,8}\.jpg$/;
const photoUrl = p => PHOTO_RE.test(p || '') ? db.storage.from('photos').getPublicUrl(p).data.publicUrl : '';
const safeImg = u => /^https:\/\/([a-z0-9-]+\.)*(googleusercontent\.com|supabase\.co)\//.test(u || '') ? u : '';
const MAP_RE = /^https:\/\/(www\.)?google\.com\/maps\?q=-?\d{1,2}\.\d{1,7},-?\d{1,3}\.\d{1,7}$/;
const ago = t => { const s = (Date.now() - new Date(t)) / 1000; if (s < 60) return 'just now'; if (s < 3600) return (s / 60 | 0) + ' min ago'; if (s < 86400) return (s / 3600 | 0) + ' h ago'; const d = s / 86400 | 0; return d === 1 ? 'yesterday' : d < 30 ? d + ' days ago' : new Date(t).toLocaleDateString(); };
const clock = t => new Date(t).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
const initial = n => esc((String(n || '?').trim()[0] || '?').toUpperCase());
const avatarHtml = (name, url) => safeImg(url) ? `<img alt="" src="${esc(safeImg(url))}" referrerpolicy="no-referrer">` : initial(name);
const rnd = () => Math.random().toString(36).slice(2, 8).replace(/[^a-z0-9]/g, 'x') || 'p';
const store = { get(k) { try { return localStorage.getItem(k); } catch { return null; } }, set(k, v) { try { localStorage.setItem(k, v); } catch {} } };
const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;

/* ---------- illustrations (animated parts never sit above the Quran and Hadith slider) ---------- */
const ART = () => `<svg class="art" viewBox="0 0 240 200" aria-hidden="true">
 <ellipse cx="120" cy="184" rx="62" ry="8" fill="#24503F" opacity=".1"/>
 <g class="box">
  <path d="M60 92h120v78a8 8 0 0 1-8 8H68a8 8 0 0 1-8-8z" fill="#D9C29A"/><path d="M60 92h120v16H60z" fill="#C9AE80"/>
  <path d="M112 92h16v86h-16z" fill="#E9B949"/><path d="M52 78l68-10 68 10v16H52z" fill="#E6D3AE"/><path d="M112 69l16-1v26h-16z" fill="#E9B949"/>
  <path d="M120 68c-14-18-34-16-32-4 2 9 20 6 32 4zm0 0c14-18 34-16 32-4-2 9-20 6-32 4z" fill="none" stroke="#E9B949" stroke-width="6" stroke-linejoin="round"/>
 </g></svg>`;
const PEOPLE = () => `<svg class="people" viewBox="0 0 360 230" aria-hidden="true">
 <ellipse cx="180" cy="214" rx="150" ry="8" fill="#24503F" opacity=".08"/>
 <g class="p-left">
  <path d="M70 120q22-12 44 0l6 90H64z" fill="#24503F"/><path d="M74 208h14M100 208h14" stroke="#1B2621" stroke-width="7" stroke-linecap="round"/>
  <path d="M108 128q22 6 36 0" stroke="#24503F" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="146" cy="128" r="6" fill="#C48A5E"/>
  <circle cx="92" cy="92" r="20" fill="#C48A5E"/><path d="M72 88q2-22 22-22t20 20q-8-8-20-7t-22 9z" fill="#2A2420"/>
  <path d="M76 98q2 20 16 22t16-22q-4 8-16 8t-16-8z" fill="#2A2420"/>
  <circle cx="86" cy="91" r="2" fill="#1B2621"/><circle cx="99" cy="91" r="2" fill="#1B2621"/>
  <path d="M86 100q6 5 12 0" stroke="#F7F7F2" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="p-right">
  <path d="M246 120q22-12 44 0l8 90h-60z" fill="#D9C29A"/><path d="M250 208h14M274 208h14" stroke="#7A5A3A" stroke-width="7" stroke-linecap="round"/>
  <path d="M252 128q-22 6-36 0" stroke="#D9C29A" stroke-width="13" stroke-linecap="round" fill="none"/><circle cx="214" cy="128" r="6" fill="#B07850"/>
  <path d="M244 96q24-46 48 0l4 40q-28 10-56 0z" fill="#E9B949"/><circle cx="268" cy="94" r="19" fill="#B07850"/>
  <path d="M248 92q0-26 20-26t20 26q-6-14-20-14t-20 14z" fill="#E9B949"/>
  <circle cx="262" cy="93" r="2" fill="#1B2621"/><circle cx="275" cy="93" r="2" fill="#1B2621"/>
  <path d="M262 101q6 5 12 0" stroke="#1B2621" stroke-width="2" fill="none" stroke-linecap="round"/>
 </g>
 <g class="gift"><g transform="translate(140 98)">
  <rect x="0" y="10" width="40" height="30" rx="4" fill="#D9C29A"/><rect x="-3" y="4" width="46" height="9" rx="3" fill="#E6D3AE"/>
  <rect x="17" y="4" width="6" height="36" fill="#E9B949"/>
  <path d="M20 4c-6-8-15-7-14-1 1 4 9 3 14 1zm0 0c6-8 15-7 14-1-1 4-9 3-14 1z" fill="none" stroke="#E9B949" stroke-width="3"/>
 </g></g>
 <path class="hrt" d="M180 70c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path class="hrt hr2" d="M162 80c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#D9A441"/>
 <path class="hrt hr3" d="M200 82c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#8DB39E"/>
</svg>`;
const CHAT_SCENE = () => `<svg class="scene" viewBox="0 0 320 230" aria-hidden="true">
 <ellipse cx="160" cy="216" rx="110" ry="7" fill="#24503F" opacity=".08"/>
 <rect x="95" y="14" width="130" height="196" rx="22" fill="#24503F"/><rect x="103" y="30" width="114" height="164" rx="12" fill="#F6F7F3"/>
 <g class="bub"><rect x="111" y="44" width="78" height="26" rx="12" fill="#fff"/><path d="M121 57h50" stroke="#C9D3CC" stroke-width="5" stroke-linecap="round"/></g>
 <g class="bub b2"><rect x="133" y="80" width="76" height="26" rx="12" fill="#336B55"/><path d="M143 93h50" stroke="#B7CFC0" stroke-width="5" stroke-linecap="round"/></g>
 <g class="bub b3"><rect x="111" y="116" width="90" height="40" rx="12" fill="#fff"/><path d="M122 130c0-6 9-6 9 0 0 5-4.5 9-4.5 9s-4.5-4-4.5-9z" fill="#E9B949"/><path d="M138 130h52M138 142h34" stroke="#C9D3CC" stroke-width="5" stroke-linecap="round"/></g>
 <circle cx="252" cy="70" r="22" fill="#E9B949" opacity=".25"/><circle cx="68" cy="150" r="16" fill="#8DB39E" opacity=".3"/>
</svg>`;
const SAFE_SCENE = () => `<svg class="scene" viewBox="0 0 320 230" aria-hidden="true">
 <ellipse cx="160" cy="216" rx="110" ry="7" fill="#24503F" opacity=".08"/>
 <circle cx="160" cy="112" r="88" fill="#EAF2EC"/>
 <g class="shield"><path d="M160 40l62 22v46c0 40-27 64-62 74-35-10-62-34-62-74V62z" fill="#24503F"/>
 <path d="M134 110l18 18 36-38" stroke="#E9B949" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
 <path d="M252 60c-3-6-12-4-11 3 1 5 11 10 11 10s10-5 11-10c1-7-8-9-11-3z" fill="#E9B949"/>
 <path d="M66 74c-2-4-8-3-7 2 0 3 7 7 7 7s7-4 7-7c1-5-5-6-7-2z" fill="#8DB39E"/>
</svg>`;

let user = null, profile = null, chan = null, live = null, slideTimer = null, ready = false, installEvt = null;
/* '' means all of Pakistan, which is what everybody sees first */
let city = store.get('freelo-view'); if (!CITIES.includes(city)) city = '';
const formCity = () => CITIES.includes(profile?.city) ? profile.city : city || 'Islamabad';
const st = { cat: '', q: '', area: '', sort: 'new', page: 0 };

function toast(msg) { $$('.toast').forEach(t => t.remove()); const t = document.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; document.body.append(t); setTimeout(() => t.remove(), 3400); }
function nice(m = '') {
 if (/rate limit|too many/i.test(m) && /email|sign/i.test(m)) return 'Too many sign-in emails were sent. Please use Google sign-in or try again later.';
 if (/limit|too many/i.test(m)) return 'You are doing that too often. Please wait a little and try again.';
 if (/duplicate key.*requests/.test(m)) return 'You already asked for this item.';
 if (/no longer message/i.test(m)) return 'You can no longer message this person.';
 if (/row-level security|permission denied/.test(m)) return 'This action is not allowed. If your account was blocked, contact us.';
 if (/push_host_ok/.test(m)) return 'This browser can not get alerts from Freelo.';
 if (/check constraint/i.test(m)) return 'Something in the form is not valid. Please check it and try again.';
 if (/Failed to fetch|NetworkError/i.test(m)) return 'No internet connection. Please try again.';
 if (/JWT|session/i.test(m)) return 'Your sign-in expired. Please sign in again.';
 return m.length > 160 ? 'Something went wrong. Please try again.' : m;
}
async function run(q) { const { data, error } = await q; if (error) { toast(nice(error.message)); throw error; } return data; }
function view(html, opt = {}) {
 if (chan) { db.removeChannel(chan); chan = null; }
 clearInterval(slideTimer);
 document.body.classList.toggle('focus-bar', !!opt.bar);
 app.innerHTML = html; if (!opt.keepScroll) window.scrollTo(0, 0);
 if (!calm()) { app.classList.remove('page-in'); void app.offsetWidth; app.classList.add('page-in'); }
}
function needLogin(why) { if (user) return true; login(why); return false; }
function modal(html, sheet = false) { dlg.className = sheet ? 'sheet' : ''; dlg.innerHTML = (sheet ? '<div class="grab" aria-hidden="true"></div>' : '') + html; if (!dlg.open) dlg.showModal(); }
const sheet = html => modal(html, true);
confirmBox.seq = 0;
function confirmBox(title, text, okText = 'Yes', danger = false) {
 return new Promise(res => {
  modal(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><div class="actions"><button class="btn ${danger ? 'danger' : ''}" data-v="1" type="button">${esc(okText)}</button><button class="btn line" data-v="0" type="button">Cancel</button></div>`);
  const my = String(++confirmBox.seq); dlg.dataset.seq = my;
  $$('[data-v]', dlg).forEach(b => b.onclick = () => { res(b.dataset.v === '1'); dlg.close(); });
  /* a menu that was just closed fires its own late close event: ignore it while this box is still open */
  const onClose = () => { if (dlg.open && dlg.dataset.seq === my) return; dlg.removeEventListener('close', onClose); res(false); };
  dlg.addEventListener('close', onClose);
 });
}
document.addEventListener('click', e => {
 const a = e.target.closest('[data-act]'); if (!a) return;
 if (a.dataset.act === 'close') dlg.close();
 if (a.dataset.act === 'login') login();
});
dlg.addEventListener('click', e => { if (e.target === dlg) dlg.close(); });
const emptyState = (title, text, btn = '') => `<div class="empty">${ART()}<h3>${title}</h3><p>${text}</p>${btn}</div>`;

/* ---------- motion helpers ---------- */
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function celebrate() {
 if (calm()) return;
 const b = document.createElement('div'); b.className = 'burst'; b.setAttribute('aria-hidden', 'true');
 const cols = ['#E9B949', '#24503F', '#8DB39E', '#D9A441', '#336B55'];
 for (let k = 0; k < 18; k++) {
  const i = document.createElement('i'), a = (k / 18) * Math.PI * 2, d = 90 + Math.random() * 90;
  i.style.background = cols[k % cols.length];
  i.style.setProperty('--dx', Math.cos(a) * d + 'px'); i.style.setProperty('--dy', Math.sin(a) * d - 40 + 'px'); i.style.setProperty('--r', (Math.random() * 540 - 270) + 'deg');
  i.style.animationDelay = (Math.random() * .12) + 's'; b.append(i);
 }
 document.body.append(b); setTimeout(() => b.remove(), 1500);
}
const stagger = el => { if (el && !calm()) { el.classList.remove('anim-in'); void el.offsetWidth; el.classList.add('anim-in'); } };

/* ---------- auth ---------- */
const rememberPage = () => { try { const h = location.hash.split('#')[1]; sessionStorage.setItem('freelo-back', h ? '#' + h : ''); } catch {} };
const GICON = '<svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>';
function login(why = 'Sign in to Freelo') {
 modal(`<h2>${esc(why)}</h2><p class="sub">Freelo is free. Your email is never shown to other users, and your photo stays hidden unless you turn it on.</p>
  <button class="btn wide line" id="g" type="button">${GICON}Continue with Google</button>
  <p class="small" style="text-align:center;margin:14px 0 6px">or get a sign-in link by email</p>
  <form id="ef"><input type="email" required maxlength="120" placeholder="you@gmail.com" autocomplete="email" aria-label="Email"><button class="btn soft wide" style="margin-top:8px">Send sign-in link</button></form>
  <p class="small" style="margin-top:12px">By signing in you agree to the <a href="#/rules" data-act="close">rules</a> and <a href="/privacy.html">privacy policy</a>.</p>
  <button class="linkbtn" data-act="close" type="button">Not now</button>`);
 $('#g', dlg).onclick = () => { rememberPage(); db.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: HOME } }); };
 $('#ef', dlg).onsubmit = async e => {
  e.preventDefault(); const b = $('button', e.target); b.disabled = true; rememberPage();
  const { error } = await db.auth.signInWithOtp({ email: $('input', e.target).value.trim(), options: { emailRedirectTo: HOME } });
  b.disabled = false;
  if (error) return toast(nice(error.message));
  modal(`<h2>Check your email</h2><p class="sub">We sent you a sign-in link. Open it on this phone or computer.</p><button class="btn" data-act="close" type="button">OK</button>`);
 };
}
$('#me').onclick = () => user ? (location.hash = '#/profile') : login();
async function loadProfile() {
 if (!user) { profile = null; paintMe(); badges(); return; }
 profile = (await db.rpc('my_profile')).data || null;
 paintMe(); badges(); listen();
 if (profile && !profile.onboarded) setTimeout(welcomeName, 300);
 else setTimeout(teamNotices, 600);
}
function paintMe() {
 const b = $('#me');
 if (!user) { b.innerHTML = ic('user'); b.setAttribute('aria-label', 'Sign in'); return; }
 b.innerHTML = avatarHtml(profile?.name, profile?.avatar); b.setAttribute('aria-label', 'Your profile');
}
async function teamNotices() {
 if (!user || dlg.open || $('.onb')) return;
 const { data } = await db.rpc('my_notices');
 if (!data?.length || dlg.open) return;
 modal(`<h2>Message from the Freelo team</h2>${data.map(n => `<div class="note" style="margin-top:10px;color:var(--ink)">${esc(n.body)}<div class="small" style="margin-top:4px">${ago(n.at)}</div></div>`).join('')}<div class="actions"><button class="btn wide" data-act="close" type="button">OK</button></div>`);
 dlg.addEventListener('close', () => { db.rpc('seen_notices').then(() => {}); }, { once: true });
}
function welcomeName() {
 if (!user || !profile || profile.onboarded) return;
 const guess = String(user.user_metadata?.given_name || user.user_metadata?.name || '').trim().split(/\s+/)[0].slice(0, 30);
 modal(`<h2>Welcome to Freelo</h2><p class="sub">What should neighbours call you? Only people you share an item with see this name.</p>
  <form id="wf"><label class="f" for="wn">First name</label><input id="wn" required maxlength="30" value="${esc(profile.name && profile.name !== 'Giver' ? profile.name : guess)}" autocomplete="given-name">
  <label class="f" for="wc">Your city</label><select id="wc">${opts(CITIES, formCity())}</select>
  <div class="actions"><button class="btn wide">Continue</button></div></form>`);
 $('#wf').onsubmit = async e => {
  e.preventDefault(); const name = $('#wn').value.trim().slice(0, 30); if (!name) return;
  try { await run(db.from('profiles').update({ name, city: $('#wc').value, onboarded: true }).eq('id', user.id)); dlg.close(); await loadProfile(); toast('Welcome, ' + name); } catch {}
 };
}

/* ---------- badges, live updates, push ---------- */
let badgeData = { requests: 0, chosen: 0, unread: 0 };
async function badges() {
 if (!user) badgeData = { requests: 0, chosen: 0, unread: 0 };
 else { const { data } = await db.rpc('my_badges'); if (data) badgeData = data; }
 const chats = (+badgeData.unread || 0) + (+badgeData.chosen || 0), mine = (+badgeData.requests || 0) + (+badgeData.offers || 0);
 const prev = badges.last || [0, 0]; badges.last = [chats, mine];
 const ping = (sel, up) => { if (up && !calm()) $$(sel).forEach(el => { el.classList.remove('ping'); void el.offsetWidth; el.classList.add('ping'); }); };
 $$('[data-badge=chats]').forEach(el => { el.textContent = chats || ''; if (el.classList.contains('count')) el.hidden = !chats; });
 $$('[data-badge=mine]').forEach(el => { el.textContent = mine || ''; if (el.classList.contains('count')) el.hidden = !mine; });
 setTimeout(() => { ping('[data-badge=chats]', chats > prev[0]); ping('[data-badge=mine]', mine > prev[1]); });
 const reps = profile?.is_admin ? +badgeData.reports || 0 : 0;
 $('#me').classList.toggle('alert', reps > 0);
 if (reps) $('#me').setAttribute('aria-label', `Your profile, ${plural(reps, 'open report', 'open reports')}`);
 if (+badgeData.notices) teamNotices();
 document.title = (chats + mine ? `(${chats + mine}) ` : '') + 'Freelo: give and get things free in Pakistan';
}
function listen() {
 if (live) db.removeChannel(live);
 live = db.channel('me-' + user.id)
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'requests' }, p => {
   if (p.new.user_id !== user.id) { if (p.new.status === 'pending') toast('Someone asked for one of your items'); badges(); if (route().name === 'mine') mine(); }
   else if (p.new.status === 'offered') { toast('Someone has what you need. Open My stuff to say yes or no.'); badges(); if (['mine', 'offers'].includes(route().name)) go(); }
  })
  .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'requests' }, p => {
   if (p.new.user_id === user.id && p.new.status === 'accepted' && p.old?.status !== 'accepted' && !p.new.need_id) toast('Good news: a giver chose you. Open Chats to plan the pickup.');
   if (p.new.user_id !== user.id && p.new.status === 'accepted' && p.new.need_id) toast('They said yes to your item. Open Chats to plan the pickup.');
   badges(); const r = route().name; if (r === 'mine' || r === 'offers' || r === 'chats') go();
  })
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages' }, p => {
   if (p.new.sender === user.id) return;
   const r = route();
   if (r.name === 'chat' && +r.id === p.new.request_id) return;
   toast('New message'); badges(); if (r.name === 'chats') chats();
  })
  .subscribe();
}
setInterval(() => { if (user && !document.hidden) badges(); }, 45000);
const pushOk = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const b64 = s => { const p = '='.repeat((4 - s.length % 4) % 4), r = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(r, c => c.charCodeAt(0)); };
const bufB64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
async function pushState() { if (!pushOk()) return 'no'; try { const r = await navigator.serviceWorker.ready; return (await r.pushManager.getSubscription()) && Notification.permission === 'granted' ? 'on' : 'off'; } catch { return 'off'; } }
async function pushOn() {
 if (!pushOk()) { toast('This browser can not show alerts. On iPhone, add Freelo to your Home Screen first.'); return false; }
 const perm = await Notification.requestPermission();
 if (perm !== 'granted') { toast('Alerts are blocked. You can allow them in your browser settings.'); return false; }
 try {
  const reg = await navigator.serviceWorker.ready;
  const sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64(VAPID) });
  const k = sub.toJSON().keys || {};
  await db.from('push_subs').delete().eq('endpoint', sub.endpoint);
  await run(db.from('push_subs').insert({ endpoint: sub.endpoint, p256dh: k.p256dh || bufB64(sub.getKey('p256dh')), auth: k.auth || bufB64(sub.getKey('auth')) }));
  toast('Alerts are on. We will tell you about requests and messages.'); return true;
 } catch { toast('Could not turn on alerts. Please try again.'); return false; }
}
async function pushOff() {
 try { const reg = await navigator.serviceWorker.ready; const sub = await reg.pushManager.getSubscription(); if (sub) { await db.from('push_subs').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe(); } toast('Alerts are off'); } catch {}
}

/* ---------- install ---------- */
const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone;
addEventListener('beforeinstallprompt', e => { e.preventDefault(); installEvt = e; if (route().name === 'browse') paintInstall(); });
const canInstall = () => !standalone() && (installEvt || isIOS);
async function install() {
 if (installEvt) { installEvt.prompt(); const r = await installEvt.userChoice; installEvt = null; $('#inst')?.remove(); if (r.outcome === 'accepted') toast('Freelo was added to your phone'); return; }
 if (isIOS) modal(`<h2>Add Freelo to your Home Screen</h2><p class="sub">In Safari, tap the Share button at the bottom, then choose Add to Home Screen. Freelo will open like an app and can show alerts.</p><button class="btn" data-act="close" type="button">Got it</button>`);
}
function paintInstall() {
 const slot = $('#instslot'); if (!slot || !canInstall() || store.get('freelo-inst-no')) return;
 slot.innerHTML = `<div class="install" id="inst"><img src="/icon-192.png" alt=""><div class="grow"><b>Get the Freelo app</b><br><span class="sub">Free, small, and opens from your Home Screen.</span></div><button class="btn sm" id="ib" type="button">Add</button><button class="icon-btn" id="ix" type="button" aria-label="Hide">${ic('x')}</button></div>`;
 $('#ib').onclick = install; $('#ix').onclick = () => { store.set('freelo-inst-no', '1'); $('#inst').remove(); };
}

/* ---------- city ---------- */
function paintCity() { $('#cityName').textContent = city || ALL; }
function setCity(c) { if (c && !CITIES.includes(c)) return; city = c; store.set('freelo-view', c); st.area = ''; paintCity(); if (route().name === 'browse') browse(); if (route().name === 'needs') needs(); }
/* quick buttons: all Pakistan, then the cities that have posts now */
async function cityChips(kind) {
 const { data } = await db.rpc('city_counts'); const el = $('#cc'); if (!el) return;
 const list = (Array.isArray(data) ? data : []).filter(c => +c[kind] > 0 && CITIES.includes(c.city)).sort((a, b) => +b[kind] - +a[kind]).slice(0, 8);
 if (city && !list.some(c => c.city === city)) list.unshift({ city, [kind]: 0 });
 el.innerHTML = `<button type="button" data-cy="" aria-pressed="${!city}">${ALL}</button>` + list.map(c => `<button type="button" data-cy="${esc(c.city)}" aria-pressed="${c.city === city}"><span>${esc(c.city)}</span> <small>${+c[kind]}</small></button>`).join('') + `<button type="button" id="cmore">More cities</button>`;
 $$('[data-cy]', el).forEach(b => b.onclick = () => setCity(b.dataset.cy));
 $('#cmore').onclick = () => $('#cityBtn').click();
}
$('#cityBtn').onclick = () => {
 sheet(`<h2>Choose your city</h2><p class="sub">See posts from all Pakistan, or only one city and places near it.</p><input id="cs" type="search" placeholder="Search cities" aria-label="Search cities" maxlength="30" style="margin-top:6px">
  <div class="citylist" id="cl"><button type="button" class="allpk" data-c="" aria-pressed="${!city}">${ALL}</button>${CITIES.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${c === city}">${esc(c)}</button>`).join('')}</div><p class="sub" id="cno" role="status" hidden>We could not find that name. Try another spelling, or choose the nearest city.</p>`);
 $$('[data-c]', dlg).forEach(b => b.onclick = () => { dlg.close(); setCity(b.dataset.c); });
 $('#cs').oninput = e => { const raw = e.target.value.trim(), v = cityKey(raw); let n = 0; $$('[data-c]', dlg).forEach(b => { const c = b.dataset.c; b.hidden = !!raw && !b.textContent.includes(raw) && !(v && (cityKey(c).includes(v) || (CITY_AKA[c] || '').split(' ').concat(CITY_AKA[c] || '').some(a => cityKey(a).startsWith(v)))); if (!b.hidden) n++; }); $('#cno').hidden = n > 0; };
};

/* ---------- onboarding (first visit only) ---------- */
function onboarding() {
 if (store.get('freelo-onb')) return;
 if (user) { store.set('freelo-onb', '1'); return; }
 const pages = [
  [PEOPLE(), 'Give what you don\u2019t use', 'Neighbours across Pakistan pass on things they no longer need. Everything is free.'],
  [CHAT_SCENE(), 'Ask, chat, pick up', 'Ask for an item. When the giver chooses you, a private chat opens to plan the pickup.'],
  [SAFE_SCENE(), 'Safe and respectful', 'Meet in a public place, never send money, and check items yourself. Nobody has to explain why they need something.']
 ];
 const o = document.createElement('div'); o.className = 'onb'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-label', 'Welcome to Freelo');
 o.innerHTML = `<button class="lang-onb" data-lang type="button"><span class="l-ur" lang="ur">اردو</span><span class="l-en" lang="en">English</span></button><button class="skip-onb" type="button">Skip</button><div class="pages">${pages.map((p, n) => `<section class="pg"${n ? ' aria-hidden="true"' : ''}>${p[0]}<h2>${p[1]}</h2><p>${p[2]}</p></section>`).join('')}</div>
  <div class="bottom"><div class="odots">${pages.map((_, n) => `<i${n ? '' : ' class="on"'}></i>`).join('')}</div><button class="btn" id="onx" type="button">Next</button></div>`;
 document.body.append(o); document.body.style.overflow = 'hidden';
 let i = 0;
 const done = () => { store.set('freelo-onb', '1'); o.remove(); document.body.style.overflow = ''; };
 const show = n => { i = n; $$('.pg', o).forEach((p, k) => { p.style.transform = `translateX(-${i * 100}%)`; p.setAttribute('aria-hidden', k !== i); }); $$('.odots i', o).forEach((d, k) => d.classList.toggle('on', k === i)); $('#onx').textContent = i === pages.length - 1 ? 'Start' : 'Next'; };
 $('#onx').onclick = () => i < pages.length - 1 ? show(i + 1) : done();
 $('.skip-onb', o).onclick = done;
 let x0 = null;
 o.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
 o.addEventListener('touchend', e => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0; if (dx < -40 && i < pages.length - 1) show(i + 1); if (dx > 40 && i) show(i - 1); x0 = null; });
 $('#onx').focus();
}

/* ---------- Quran and Hadith slider (kept quiet: nothing animates above or around it) ---------- */
function sliderHtml() {
 return `<section class="slider" aria-roledescription="carousel" aria-label="Words about giving" id="slider">
  <div class="slides" id="slides">${SLIDES.map((s, n) => `<div class="slide" role="group" aria-roledescription="slide" aria-label="${n + 1} of ${SLIDES.length}"${n ? ' aria-hidden="true"' : ''}>
   <div class="kind">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>
   ${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p class="mean">${esc(s.mean)}</p><div class="ref">${esc(s.ref)}</div></div>`).join('')}</div>
  <div class="ctl"><div class="dots">${SLIDES.map((_, n) => `<button type="button" data-go="${n}" aria-label="Show ${n + 1}"${n ? '' : ' aria-current="true"'}></button>`).join('')}</div>
   <button class="arrow" type="button" data-step="-1" aria-label="Previous">${ic('back')}</button><button class="arrow" type="button" data-step="1" aria-label="Next">${ic('next')}</button></div></section>`;
}
function startSlider() {
 const box = $('#slider'); if (!box) return;
 let i = Math.floor(Date.now() / 864e5) % SLIDES.length, paused = false;
 const show = n => {
  if (!box.isConnected) return;
  i = (n + SLIDES.length) % SLIDES.length;
  $('#slides').style.transform = `translateX(-${i * 100}%)`;
  const cur = $$('.slide', box)[i]; if (cur) $('#slides').style.height = cur.offsetHeight + 'px';
  $$('.slide', box).forEach((s, k) => s.setAttribute('aria-hidden', k !== i));
  $$('[data-go]', box).forEach((d, k) => d.toggleAttribute('aria-current', k === i));
 };
 show(i); addEventListener('resize', () => show(i), { passive: true }); document.fonts?.ready.then(() => show(i));
 $$('[data-go]', box).forEach(d => d.onclick = () => show(+d.dataset.go));
 $$('[data-step]', box).forEach(d => d.onclick = () => show(i + +d.dataset.step));
 box.onmouseenter = box.onfocusin = () => paused = true;
 box.onmouseleave = box.onfocusout = () => paused = false;
 let x0 = null;
 box.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; paused = true; }, { passive: true });
 box.addEventListener('touchend', e => { if (x0 !== null) { const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); } x0 = null; paused = false; });
 if (!calm()) slideTimer = setInterval(() => { if (!paused && !document.hidden) show(i + 1); }, 9000);
}

/* ---------- browse ---------- */
const PAGE = 24;
function browse() {
 view(`<div class="searchbar"><form class="search" id="sf" role="search">${ic('search')}<input id="q" type="search" maxlength="60" placeholder="Search free items" value="${esc(st.q)}" aria-label="Search items" enterkeyhint="search"><button class="btn sm">Search</button></form></div>
 <div class="cats" role="group" aria-label="Category">${['', ...CATS].map(c => `<button type="button" class="cat" data-cat="${esc(c)}" aria-pressed="${st.cat === c}"><span class="ci">${ic(c || 'all')}</span>${c || 'Everything'}</button>`).join('')}</div>
 <div id="instslot"></div>
 <section class="strip" aria-label="Give an item"><div class="mini">${PEOPLE()}</div><div class="txt"><strong>Have something you don't use?</strong><p class="sub" id="gline">${city ? `Give it to a neighbour in ${esc(city)}. It takes a minute.` : 'Give it to someone who needs it. It takes a minute.'}</p><a class="btn sm" href="#/give">${ic('plus')}Give an item</a></div></section>
 <div id="nudge"></div>
 <section id="asks" class="asks" hidden></section>
 <div class="listhead"><h2>Free in ${esc(city || 'Pakistan')}</h2><div class="ctl">
  ${city && AREAS[city].length ? `<select id="ar" aria-label="Area"><option value="">All areas</option>${opts(AREAS[city], st.area)}</select>` : ''}
  <select id="so" aria-label="Sort"><option value="new"${st.sort === 'new' ? ' selected' : ''}>Newest</option><option value="soon"${st.sort === 'soon' ? ' selected' : ''}>Leaving soon</option></select></div></div>
 <div class="chips citychips" id="cc" role="group" aria-label="City"></div>
 <div id="sitenote"></div>
 <div class="grid" id="list">${'<div class="skel"></div>'.repeat(8)}</div><div class="more" id="more"></div><div id="near"></div>
 <a class="needline" href="#/needs">${ic('hand')}<span class="grow"><b id="nl">People near you need things too</b><small>See what neighbours are asking for, or ask for something you need</small></span>${ic('next')}</a>
 <section class="words"><h2 class="t-sec">Words about giving</h2>${sliderHtml()}</section>
 <section style="margin-top:34px"><h2 class="t-sec">How Freelo works</h2><div class="settings">
  <div class="setrow">${ic('camera')}<div class="grow"><b>Post a photo</b><small>Takes a minute and costs nothing</small></div></div>
  <div class="setrow">${ic('heart')}<div class="grow"><b>Neighbours ask</b><small>You choose who gets it, no reasons needed</small></div></div>
  <div class="setrow">${ic('chat')}<div class="grow"><b>Chat and meet</b><small>Agree a public place and hand it over</small></div></div></div></section>`);
 startSlider(); paintInstall(); siteNote(); cityChips('items'); homeNeeds(); nudges();
 inCity(db.from('needs').select('id', { count: 'exact', head: true }).eq('status', 'open')).gt('expires_at', new Date().toISOString()).then(({ count }) => { const n = $('#nl'); if (n && count) n.textContent = `${plural(count, 'person', 'people')} in ${city || 'Pakistan'} ${count === 1 ? 'needs' : 'need'} something`; });
 db.rpc('stats').then(({ data }) => { const g = $('#gline'); if (data && g && +data.given >= 10) g.textContent = `${+data.given} things already found a new home. Yours could be next.`; });
 $('#sf').onsubmit = e => { e.preventDefault(); st.q = $('#q').value.trim().slice(0, 60); $('#q').blur(); load(); };
 $('#ar') && ($('#ar').onchange = e => { st.area = e.target.value; load(); });
 $('#so').onchange = e => { st.sort = e.target.value; load(); };
 $$('[data-cat]').forEach(b => b.onclick = () => { st.cat = b.dataset.cat; $$('[data-cat]').forEach(x => x.setAttribute('aria-pressed', x === b)); load(); });
 load();
 onboarding();
}
const inCity = q => city ? q.eq('city', city) : q;
/* what people are asking for, shown on the home page */
async function homeNeeds() {
 const cols = 'id,title,category,city,area,created_at', base = () => db.from('needs').select(cols).eq('status', 'open').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false }).limit(10);
 const near = city ? nearTo(city) : [];
 const { data } = await (city ? base().in('city', [city, ...near]) : base());
 const el = $('#asks'); if (!el || !Array.isArray(data) || !data.length) return;
 el.innerHTML = `<div class="listhead"><h2>People are asking for</h2><a href="#/needs">See all</a></div><div class="askrow">${data.map(n => `<a class="askcard" href="#/need/${+n.id}"><span class="ci">${ic(n.category)}</span><span class="grow"><b class="title">${esc(n.title)}</b><small class="ameta">${esc(n.area)}, ${esc(n.city)}</small></span></a>`).join('')}</div>`;
 el.hidden = false;
}
/* gentle reminders for the signed-in person: people waiting for an answer, and items that fit their needs */
async function nudges() {
 if (!user) return;
 const { data } = await db.rpc('my_nudges'); const el = $('#nudge'); if (!el || !data) return;
 el.innerHTML = (data.waiting || []).map(w => `<a class="needline nudge" href="#/mine">${ic('clock')}<span class="grow"><b>${plural(+w.n, 'person is', 'people are')} waiting for your answer</b><small class="title">${esc(w.title)}</small></span>${ic('next')}</a>`).join('')
  + (data.matches || []).map(m => `<a class="needline nudge" href="#/item/${+m.id}">${ic('heart')}<span class="grow"><b>Someone posted what you may need</b><small class="title">${esc(m.title)}</small><small class="ameta">${esc(m.area)}, ${esc(m.city)}</small></span>${ic('next')}</a>`).join('');
}
async function siteNote() {
 const { data } = await db.rpc('site_notice');
 const el = $('#sitenote'); if (!el) return;
 const paused = profile?.blocked ? `<div class="sitenote stop">${ic('info')}<span>Your account is paused, so you can not post, ask or chat. Email <a href="mailto:shaheerawan001@gmail.com">the Freelo team</a> if this is a mistake.</span></div>` : '';
 el.innerHTML = paused + (data && store.get('freelo-note') !== data ? `<div class="sitenote">${ic('bell')}<span>${esc(data)}</span><button type="button" id="snx" aria-label="Hide">${ic('x')}</button></div>` : '');
 $('#snx')?.addEventListener('click', e => { store.set('freelo-note', data); e.target.closest('.sitenote').remove(); });
}
async function load(more = false) {
 st.page = more ? st.page + 1 : 0;
 const base = () => db.from('items').select('id,title,description,category,area,city,photos,condition,created_at,status').eq('status', 'available').eq('hidden', false).gt('expires_at', new Date().toISOString())
  .order(st.sort === 'soon' ? 'expires_at' : 'created_at', { ascending: st.sort === 'soon' });
 const term = st.q.replace(/[^\p{L}\p{N} -]/gu, ' ').trim();
 const pick = q => { if (st.cat) q = q.eq('category', st.cat); if (term) q = q.or(`title.ilike.*${term}*,description.ilike.*${term}*`); return q; };
 let q = pick(inCity(base())).range(st.page * PAGE, st.page * PAGE + PAGE - 1);
 if (st.area) q = q.eq('area', st.area);
 const here = city, near = !more && city && !st.area ? nearTo(city) : [];
 if (!more && $('#near')) $('#near').innerHTML = '';
 if (near.length) pick(base()).in('city', near).limit(12).then(({ data }) => { const n = $('#near'); if (n && city === here && data?.length) n.innerHTML = `<div class="listhead"><h2>Near ${esc(here)}</h2></div><div class="grid">${data.map(i => cardHtml(i, true)).join('')}</div>`; });
 let rows; try { rows = await run(q); } catch { rows = []; }
 const el = $('#list'); if (!el) return;
 const html = rows.map(i => cardHtml(i, !city)).join('');
 if (more) el.insertAdjacentHTML('beforeend', html); else { stagger(el); el.innerHTML = html || `<div style="grid-column:1/-1">${emptyState('Nothing here yet', term || st.cat || st.area ? 'Try another search, category or area.' : 'Be the first in ' + esc(city || 'Pakistan') + ' to give something away.', '<a class="btn" href="#/give">Give an item</a>')}</div>`; }
 $('#more').innerHTML = rows.length === PAGE ? '<button class="btn line" type="button" id="mb">Show more</button>' : '';
 $('#mb')?.addEventListener('click', () => load(true));
}
function cardHtml(i, showCity) {
 const src = photoUrl(i.photos?.[0]);
 return `<a class="card" href="#/item/${+i.id}"><div class="ph">${src ? `<img loading="lazy" alt="" src="${esc(src)}">` : `<span class="noimg">${ic(i.category)}</span>`}${i.status && i.status !== 'available' ? `<span class="state">${esc(i.status)}</span>` : ''}</div>
  <div class="body"><h3>${esc(i.title)}</h3>${i.description ? `<p class="snip">${esc(i.description)}</p>` : ''}<div class="meta">${ic('pin')}<span>${showCity ? `${esc(i.city)}, ${esc(i.area)}` : `${esc(i.area)}, ${ago(i.created_at)}`}</span></div>${showCity ? `<div class="meta">${ic('clock')}<span>${ago(i.created_at)}</span></div>` : ''}</div></a>`;
}

/* ---------- item ---------- */
const REQ_TEXT = {
 pending: ['wait', 'Your request was sent. The giver will choose someone soon.'],
 accepted: ['', 'The giver chose you. Open the chat and agree on a public pickup place.'],
 declined: ['no', 'The giver chose someone else this time. New items come every day.'],
 closed: ['no', 'This item was given to someone else.'],
 offered: ['', 'A neighbour wants to give you this for your need. Your name is hidden until you say yes.']
};
const trustHtml = (c, who) => {
 if (!c) return '';
 const bits = [`Joined ${esc(c.since)}`];
 if (who === 'giver') { bits.push(+c.given ? plural(+c.given, 'item given', 'items given') : 'first post'); if (+c.thanks) bits.push(plural(+c.thanks, 'thank you received', 'thank yous received')); }
 else { bits.push(+c.received ? `received ${+c.received} before` : 'first request'); if (+c.thanked) bits.push(`said thanks ${plural(+c.thanked, 'time', 'times')}`); }
 if (c.google) bits.push('Google verified');
 return bits.join(', ');
};
const ITEM_COLS = 'id,title,description,category,condition,city,area,photos,status,created_at,expires_at,hidden,hidden_note';
async function item(id) {
 view('<div class="item"><div class="gal"><div class="skel" style="aspect-ratio:1/1;border-radius:0"></div></div></div>');
 const i = (await db.from('items').select(ITEM_COLS).eq('id', id).maybeSingle()).data;
 if (!i) return view(emptyState('This item is not available', 'It was given away, removed, or the link is wrong.', '<a class="btn" href="#/">Browse other items</a>'));
 const [reqRes, cardRes] = await Promise.all([user ? db.from('requests').select('id,status').eq('item_id', id).eq('user_id', user.id).maybeSingle() : { data: null }, db.rpc('giver_card', { i: id })]);
 const myReq = reqRes.data, giver = cardRes.data, mine = !!(user && giver?.mine);
 const pics = (i.photos || []).map(photoUrl).filter(Boolean);
 let action = '', status = '';
 if (mine) { action = `<a class="btn" href="#/mine">See requests</a><a class="btn line" href="#/edit/${+i.id}">${ic('edit')}Edit</a>`; status = i.hidden ? `<div class="status no">Hidden by the Freelo team. ${esc(i.hidden_note || '')}</div>` : `<div class="status">This is your item. ${i.status === 'available' ? 'People can ask for it now.' : 'Status: ' + esc(i.status) + '.'}</div>`; }
 else if (i.hidden) status = `<div class="status no">This post is hidden while the Freelo team checks it.</div>`;
 else if (myReq) {
  const [cls, text] = REQ_TEXT[myReq.status] || REQ_TEXT.pending;
  status = `<div class="status ${cls}">${text}</div>`;
  if (myReq.status === 'accepted') action = `<a class="btn" href="#/chat/${+myReq.id}">${ic('chat')}Open chat with the giver</a>`;
  if (myReq.status === 'offered') action = `<button class="btn" type="button" data-yes="${+myReq.id}">${ic('check')}Yes, I want it</button><button class="btn line" type="button" data-no="${+myReq.id}">No, thank you</button>`;
  if (myReq.status === 'pending') action = `<button class="btn line" id="cancel" type="button">Cancel my request</button>`;
 }
 else if (i.status === 'available' && !i.hidden) action = `<button class="btn" id="ask" type="button">${ic('heart')}Ask for this item</button>`;
 else status = `<div class="status no">This item is already ${i.status === 'given' ? 'given to' : 'reserved for'} someone.</div>`;
 const shareBtn = `<button class="icon-btn" id="share" type="button" aria-label="Share this item">${ic('share')}</button>`;
 view(`<div class="item">
  <div class="gal"><div class="track" id="track">${pics.length ? pics.map((p, n) => `<img alt="${esc(i.title)}, photo ${n + 1}" src="${esc(p)}"${n ? ' loading="lazy"' : ''}>`).join('') : `<div class="noimg">${ic(i.category)}</div>`}</div>
   ${pics.length > 1 ? `<div class="gdots" aria-hidden="true">${pics.map((_, n) => `<i${n ? '' : ' class="on"'}></i>`).join('')}</div>` : ''}
   <button class="icon-btn back" type="button" id="bk" aria-label="Back">${ic('back')}</button></div>
  <div>
   <h1>${esc(i.title)}</h1>
   <div class="where"><span>${ic('pin')}${esc(i.area)}, ${esc(i.city)}</span><span>${ic('clock')}${ago(i.created_at)}</span></div>
   <div class="facts"><div class="fact">${ic(i.category)}<div><small>Category</small><b>${esc(i.category)}</b></div></div><div class="fact">${ic('star')}<div><small>Condition</small><b>${esc(i.condition)}</b></div></div></div>
   <h2 class="t-sec" style="margin:16px 0 0">Description</h2>
   ${i.description ? `<p class="desc">${esc(i.description)}</p>` : `<p class="desc sub">${mine ? 'You did not add a description. Tap Edit to tell people what is good and what is not.' : 'The giver did not add a description. If you are chosen, ask in the chat before you travel.'}</p>`}
   ${giver && !mine ? `<div class="trust"><span class="badge">${ic(giver.google ? 'verified' : 'user')}</span><div><div class="t1">About the giver</div><div class="t2">${trustHtml(giver, 'giver')}</div></div></div>` : ''}
   ${status}
   <div class="actionbar">${action}${shareBtn}</div>
   <details class="safety"><summary>${ic('shield')}This is charity. Stay safe.</summary><ul>
    <li>Items are given as they are, with no guarantee. Check the item before you take it.</li>
    <li>Check electronics, appliances, baby items and food carefully before using them.</li>
    <li>Meet in a public place in daylight and bring someone with you.</li>
    <li>Never pay money or share bank details, even for "delivery". Report anyone who asks.</li></ul></details>
   ${mine ? '' : `<button class="linkbtn" id="rep" type="button">Report this post</button>`}
   ${profile?.is_admin ? adminBar('item', i) : ''}
  </div></div>`, { bar: innerWidth < 900 });
 $('#bk').onclick = () => history.length > 1 ? history.back() : (location.hash = '#/');
 const tr = $('#track');
 if (pics.length > 1) tr.addEventListener('scroll', () => { const n = Math.round(tr.scrollLeft / tr.clientWidth); $$('.gdots i').forEach((d, k) => d.classList.toggle('on', k === n)); }, { passive: true });
 $('#share').onclick = async () => {
  const url = HOME + '#/item/' + i.id, text = `${i.title} is free on Freelo (${i.area}, ${i.city})`;
  shareIt('Share this item', text, url);
 };
 $('#ask')?.addEventListener('click', () => {
  if (!needLogin('Sign in to ask for this item')) return;
  sheet(`<h2>Ask for ${esc(i.title)}</h2><p class="sub">Your name is not shown. The giver sees this note, when you joined and how many items you received before. They see your first name only if they choose you.</p>
   <form id="rf"><textarea id="note" rows="3" maxlength="300" placeholder="Optional: when you can pick it up, for example 'I can come to ${esc(i.area)} after 5 pm'"></textarea>
   <label class="check"><input type="checkbox" required> I will check the item myself and meet in a public place.</label>
   <div class="actions"><button class="btn wide">Send request</button></div></form>`);
  $('#rf').onsubmit = async e => { e.preventDefault(); const b = $('button', e.target); b.disabled = true; try { await run(db.from('requests').insert({ item_id: i.id, note: $('#note').value.trim() || null })); dlg.close(); toast('Request sent. We will tell you when the giver chooses.'); celebrate(); askAlerts(); item(id); } catch { b.disabled = false; } };
 });
 $('#cancel')?.addEventListener('click', async () => { if (await confirmBox('Cancel your request?', 'The giver will no longer see your request.', 'Cancel request', true)) { await run(db.from('requests').delete().eq('id', myReq.id)); toast('Request cancelled'); item(id); } });
 $('#rep')?.addEventListener('click', () => report({ item_id: i.id }, 'post'));
 wireOffers(app, () => { location.hash = '#/offers'; });
 wireAdminBar(() => item(id));
}
async function shareIt(title, text, url) {
 text = window.freeloUrdu?.say(text) || text;
 if (navigator.share) { try { await navigator.share({ title: 'Freelo', text, url }); } catch {} return; }
 sheet(`<h2>${title}</h2><div class="menu"><a href="${esc('https://wa.me/?text=' + encodeURIComponent(text + ': ' + url))}" target="_blank" rel="noopener noreferrer">${ic('chat')}Share on WhatsApp</a><button type="button" id="cp">${ic('share')}Copy link</button></div>`);
 $('#cp').onclick = async () => { try { await navigator.clipboard.writeText(url); toast('Link copied'); } catch { toast(url); } dlg.close(); };
}
function report(target, what) {
 if (!needLogin('Sign in to report')) return;
 sheet(`<h2>Report this ${what}</h2><form id="pf"><div class="seg" id="why">${['Asking for money', 'Banned item', 'Scam or fake', 'Rude or unsafe', 'Other'].map(r => `<button type="button" data-k="${r}" aria-pressed="false">${r}</button>`).join('')}</div>
  <textarea id="more" rows="2" maxlength="200" placeholder="Anything else (optional)" style="margin-top:12px"></textarea>
  ${target.request_id ? '<p class="small" style="margin-top:10px">To check your report, the Freelo team will be able to read this chat.</p>' : ''}
  <div class="actions"><button class="btn wide">Send report</button></div></form>`);
 let why = '';
 $$('#why button', dlg).forEach(b => b.onclick = () => { why = b.dataset.k; $$('#why button', dlg).forEach(x => x.setAttribute('aria-pressed', x === b)); });
 $('#pf').onsubmit = async e => { e.preventDefault(); if (!why) return toast('Pick a reason'); try { await run(db.from('reports').insert({ ...target, reason: (why + '. ' + $('#more').value.trim()).trim().slice(0, 300) })); dlg.close(); toast('Report sent. Thank you for keeping Freelo safe.'); } catch {} };
}
async function askAlerts() {
 if (!pushOk() || Notification.permission !== 'default' || store.get('freelo-ask-push')) return;
 store.set('freelo-ask-push', '1');
 setTimeout(async () => { if (await confirmBox('Get an alert when something happens?', 'We will tell you when a giver chooses you or sends a message. Nothing else.', 'Turn on alerts')) pushOn(); }, 900);
}

/* ---------- give and edit: 3 steps ---------- */
async function squash(file) {
 if (!/^image\//.test(file.type)) throw new Error('Please choose a photo');
 if (file.size > 25e6) throw new Error('This photo is too large');
 const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
 const k = Math.min(1, 1100 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
 c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k);
 c.getContext('2d').drawImage(bmp, 0, 0, c.width, c.height);
 for (const q of [.8, .68, .55, .42]) { const b = await new Promise(r => c.toBlob(r, 'image/jpeg', q)); if (b && b.size < 380000) return b; }
 throw new Error('Photo is too big, try another one');
}
const NEED_COLS = 'id,title,details,category,city,area,status,created_at,expires_at';
async function give(needId) {
 if (!needId || !user) return giveForm(null);
 const { data: n } = await db.from('needs').select(NEED_COLS).eq('id', needId).maybeSingle();
 if (!n || n.status !== 'open') return view(emptyState('Someone already helped', 'This need is closed now. Thank you for wanting to help.', '<a class="btn" href="#/needs">See other needs</a>'));
 giveForm(null, n);
}
async function edit(id) {
 if (!needLogin('Sign in to edit')) return;
 const [ir, cr] = await Promise.all([db.from('items').select(ITEM_COLS).eq('id', id).maybeSingle(), db.rpc('giver_card', { i: id })]);
 const i = ir.data;
 if (!i || !cr.data?.mine) return view(emptyState('You can not edit this item', 'Only the giver can edit a post.', '<a class="btn" href="#/mine">My stuff</a>'));
 if (i.status === 'given') return view(emptyState('This item was already given', 'Given items can not be edited.', '<a class="btn" href="#/mine">My stuff</a>'));
 giveForm(i);
}
function giveForm(old, need = null) {
 if (!needLogin('Sign in to give an item')) return view(emptyState('Sign in to give an item', 'It takes less than a minute.', '<button class="btn" data-act="login" type="button">Sign in</button>'));
 const f = old ? { photos: (old.photos || []).map(p => ({ path: p, url: photoUrl(p) })), title: old.title, desc: old.description || '', cat: old.category, cond: old.condition, city: old.city, area: old.area }
  : { photos: [], title: need?.title || '', desc: '', cat: CATS.includes(need?.category) ? need.category : '', cond: 'Good', city: AREAS[need?.city] ? need.city : formCity(), area: '' };
 const removed = [];
 let step = 0, nudged = false;
 const names = ['Photos', 'About the item', 'Pickup'];
 const paint = () => {
  view(`<div class="form"><div class="steps-top"><div class="stepname">Step ${step + 1} of 3: ${names[step]}</div><div class="progress"><i style="width:${(step + 1) * 33.4}%"></i></div></div><div id="stp"></div></div>
   <div class="footbar"><div class="in">${step ? `<button class="btn line" id="bk" type="button">${ic('back')}Back</button>` : `<a class="btn line" href="${old ? '#/mine' : need ? '#/need/' + +need.id : '#/'}">Cancel</a>`}<button class="btn" id="nx" type="button">${step < 2 ? 'Next' : old ? 'Save changes' : need ? 'Give this item' : 'Post for free'}</button></div></div>`, { bar: true });
  const s = $('#stp');
  if (step === 0) {
   s.innerHTML = `${need ? `<div class="status">You are helping a neighbour in ${esc(need.area)} who needs: ${esc(need.title)}. They see it first. If they say yes, a chat opens. If they say no, it is shown to everyone.</div>` : ''}<h1 class="t-page">${old ? 'Edit your photos' : 'Add photos'}</h1><p class="sub">Clear photos get picked up faster. Add up to 4, the first one is the cover.</p>
    ${f.photos.length < 4 ? `<button type="button" class="drop" id="add">${ic('camera')}<strong>${f.photos.length ? 'Add another photo' : 'Take or choose a photo'}</strong><span class="small">At least one photo is needed</span></button>` : ''}
    <input type="file" id="file" accept="image/*" multiple class="sr">
    <div class="thumbs">${f.photos.map((p, n) => `<div class="t"><img alt="Photo ${n + 1}" src="${esc(p.url)}">${n ? '' : '<span class="cover">Cover</span>'}<button type="button" class="x" data-n="${n}" aria-label="Remove photo ${n + 1}">${ic('x')}</button></div>`).join('')}</div>
    <div class="note"><b>Tip:</b> take photos in daylight and show any marks or defects honestly.</div>`;
   $('#add')?.addEventListener('click', () => $('#file').click());
   $('#file').onchange = async e => {
    for (const file of [...e.target.files].slice(0, 4 - f.photos.length)) { try { const blob = await squash(file); f.photos.push({ blob, url: URL.createObjectURL(blob) }); } catch (err) { toast(err.message); } }
    e.target.value = ''; paint();
   };
   $$('.thumbs .x').forEach(b => b.onclick = () => { const p = f.photos.splice(+b.dataset.n, 1)[0]; if (p.blob) URL.revokeObjectURL(p.url); if (p.path) removed.push(p.path); paint(); });
  }
  if (step === 1) {
   s.innerHTML = `<h1 class="t-page">About the item</h1>
    <label class="f" for="t">What are you giving?</label><input id="t" maxlength="80" placeholder="For example: wooden study table" value="${esc(f.title)}">
    <label class="f" for="d">Description</label><p class="small" style="margin:0 0 6px">Tell people what it is, what is good about it, and any problem it has.</p>
    <textarea id="d" rows="5" maxlength="800" placeholder="For example: Gas heater, 2 years old. Heats one room well. The handle is broken but it is safe to use.">${esc(f.desc)}</textarea>
    <div class="chips" id="dc">${['What is good', 'Any problem', 'Age and size', 'Pickup time'].map(x => `<button type="button">${ic('plus')}${x}</button>`).join('')}<span class="small" id="dn">${f.desc.length}/800</span></div>
    <p class="small" style="margin:6px 0 0">Do not write your home address or phone number.</p>
    <label class="f">Category</label><div class="catgrid" id="cg">${CATS.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${f.cat === c}">${ic(c)}${esc(c)}</button>`).join('')}</div>
    <label class="f">Condition</label><div class="seg" id="cond">${CONDS.map(x => `<button type="button" data-k="${x}" aria-pressed="${x === f.cond}">${x}</button>`).join('')}</div>
    <div class="note"><b>Not allowed:</b> medicines, drugs, tobacco, alcohol, weapons, fireworks, ID cards, SIMs, bank cards, stolen or fake items, wild animals. Posts asking for money are removed.</div>`;
   $$('#cg button').forEach(b => b.onclick = () => { f.cat = b.dataset.c; $$('#cg button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
   $$('#cond button').forEach(b => b.onclick = () => { f.cond = b.dataset.k; $$('#cond button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
   $('#t').oninput = e => f.title = e.target.value; $('#d').oninput = e => { f.desc = e.target.value; $('#dn').textContent = f.desc.length + '/800'; };
   $$('#dc button').forEach(b => b.onclick = () => { const d = $('#d'), v = d.value.trimEnd(); d.value = ((v ? v + '\n' : '') + b.textContent + ': ').slice(0, 800); d.dispatchEvent(new Event('input')); d.focus(); d.setSelectionRange(d.value.length, d.value.length); });
  }
  if (step === 2) {
   const list = AREAS[f.city] || [], other = f.area && !list.includes(f.area);
   s.innerHTML = `<h1 class="t-page">Where is the pickup?</h1><p class="sub">Only the area is shown. You agree the exact public place in the chat.</p>
    <label class="f" for="ci">City</label><select id="ci">${opts(CITIES, f.city)}</select>
    <label class="f" for="a">Area or sector</label>${list.length ? `<select id="a"><option value="">Choose your area</option>${opts(list, other ? '' : f.area)}<option value="__other"${other ? ' selected' : ''}>Other area</option></select>` : ''}
    <input id="ao" maxlength="60" placeholder="Type your area" value="${esc(other || !list.length ? f.area : '')}"${list.length && !other ? ' hidden' : ''} style="margin-top:8px" aria-label="Your area">
    <div class="preview" aria-label="Preview">${cardHtml({ id: 0, title: f.title || 'Your item', category: f.cat, area: f.area || 'Your area', photos: [], created_at: new Date() }).replace(/<span class="noimg">.*?<\/span>/, f.photos[0] ? `<img alt="" src="${esc(f.photos[0].url)}">` : '$&').replace('<a class="card" href="#/item/0">', '<div class="card" aria-hidden="true">').replace(/<\/a>$/, '</div>')}</div>
    <label class="check"><input type="checkbox" id="ok"${old ? ' checked' : ''}> This item is mine, it is legal and safe, and I am giving it free with no conditions.</label>`;
   $('#ci').onchange = e => { f.city = e.target.value; f.area = ''; paint(); };
   $('#a')?.addEventListener('change', e => { const v = e.target.value; $('#ao').hidden = v !== '__other'; f.area = v === '__other' ? $('#ao').value.trim() : v; if (v === '__other') $('#ao').focus(); });
   $('#ao').oninput = e => f.area = e.target.value.trim();
  }
  $('#bk')?.addEventListener('click', () => { step--; paint(); });
  $('#nx').onclick = () => {
   if (step === 0 && !f.photos.length) return toast('Please add at least one photo');
   if (step === 1) { f.title = $('#t').value.trim(); if (f.title.length < 3) { $('#t').focus(); return toast('Please write what you are giving'); } if (!f.cat) return toast('Please choose a category'); if (!f.desc.trim() && !nudged) { nudged = true; $('#d').scrollIntoView({ block: 'center' }); $('#d').focus(); return toast('A short description helps people decide. Tap Next again to skip.'); } }
   if (step < 2) { step++; return paint(); }
   if (!f.area || f.area.length < 2) return toast('Please choose or type your area');
   if (!$('#ok').checked) return toast('Please confirm the item is yours and safe to give');
   submit();
  };
 };
 const submit = async () => {
  const b = $('#nx'); b.disabled = true; b.textContent = old ? 'Saving...' : 'Posting...';
  try {
   const paths = [];
   for (const p of f.photos) {
    if (p.path) { paths.push(p.path); continue; }
    const path = `${crypto.randomUUID()}/${Date.now()}-${rnd()}.jpg`;
    await run(db.storage.from('photos').upload(path, p.blob, { contentType: 'image/jpeg' })); paths.push(path); p.path = path;
   }
   const row = { title: f.title, description: f.desc.trim() || null, category: f.cat, condition: f.cond, city: f.city, area: f.area.slice(0, 60), photos: paths };
   if (old) {
    await run(db.from('items').update(row).eq('id', old.id));
    if (removed.length) db.storage.from('photos').remove(removed);
    toast('Changes saved'); location.hash = '#/item/' + old.id;
   } else {
    const r = await run(db.from('items').insert(row).select('id').single());
    if (need) {
     const { error } = await db.rpc('offer_need', { n: need.id, i: r.id });
     if (!error) return offerSent(row.title);
     toast(nice(error.message) + ' Your item is posted for everyone instead.');
    }
    posted(r.id, row.title);
   }
  } catch { b.disabled = false; b.textContent = old ? 'Save changes' : need ? 'Give this item' : 'Post for free'; }
 };
 paint();
}
function offerSent(title) {
 view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
  <h1>Your offer was sent</h1><p class="sub">The person will look at ${esc(title)} and say yes or no. If they say yes, a chat opens and we will tell you. If they say no, your item is shown to everyone.</p>
  <div class="actions" style="justify-content:center"><a class="btn" href="#/mine">My stuff</a><a class="btn line" href="#/needs">See other needs</a></div></div>`);
 celebrate(); badges(); askAlerts();
}
function wireOffers(el, after) {
 $$('[data-yes]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Say yes to this item?', 'A chat opens, and you will see each other\u2019s first name. Other offers for this need are let go.', 'Yes, I want it')) return; try { await run(db.rpc('answer_offer', { r: +b.dataset.yes, yes: true })); toast('Now agree on a public pickup place in the chat.'); celebrate(); badges(); location.hash = '#/chat/' + b.dataset.yes; } catch { after(); } });
 $$('[data-no]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Say no to this item?', 'The giver is told it was not needed this time. They never see your name.', 'No, thank you')) return; try { await run(db.rpc('answer_offer', { r: +b.dataset.no, yes: false })); toast('Okay. Your need is still open.'); badges(); } catch {} after(); });
}
function posted(id, title) {
 view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>
  <h1>Your item is live</h1><p class="sub">${esc(title)} is now showing to neighbours in ${esc(city)}. We will tell you when someone asks for it.</p>
  <div class="actions" style="justify-content:center"><a class="btn" href="#/item/${+id}">View your post</a><a class="btn line" href="#/give">Give another</a></div></div>`);
 celebrate(); askAlerts();
}

/* ---------- my stuff ---------- */
let tab = 'giving';
const PILL = { pending: '<span class="pill wait">Waiting for the giver</span>', accepted: '<span class="pill">The giver chose you</span>', declined: '<span class="pill no">Went to someone else</span>', closed: '<span class="pill no">Went to someone else</span>' };
async function mine() {
 if (!needLogin('Sign in to see your items')) return view(emptyState('Your items and requests live here', 'Sign in to give things away or ask for them.', '<button class="btn" data-act="login" type="button">Sign in</button>'));
 view(`<h1 class="t-page">My stuff</h1><div class="tabsw" role="group" aria-label="Show"><button type="button" data-t="giving" aria-pressed="${tab === 'giving'}">I'm giving</button><button type="button" data-t="getting" aria-pressed="${tab === 'getting'}">I asked for</button><button type="button" data-t="needs" aria-pressed="${tab === 'needs'}">I need</button></div><div id="ml"><div class="skel" style="aspect-ratio:5/1"></div></div>`, { keepScroll: mine.keep });
 mine.keep = false;
 $$('[data-t]').forEach(b => b.onclick = () => { tab = b.dataset.t; mine(); });
 const el = $('#ml');
 if (tab === 'giving') {
  const items = await run(db.rpc('my_items')) || [];
  stagger(el);
  el.innerHTML = items.map(i => {
   const expired = new Date(i.expires_at) < new Date() && i.status === 'available';
   const rq = (i.requests || []).sort((a, b) => (b.status !== 'pending') - (a.status !== 'pending') || new Date(a.created_at) - new Date(b.created_at));
   const src = photoUrl(i.photos?.[0]);
   const pill = i.hidden ? '<span class="pill no">Hidden by the Freelo team</span>' : i.status === 'given' ? '<span class="pill done">Given</span>' : i.status === 'reserved' ? `<span class="pill wait">${rq.some(r => r.status === 'offered') ? 'Offered, waiting for their answer' : 'Reserved'}</span>` : expired ? '<span class="pill no">Hidden, 30 days passed</span>' : '<span class="pill">Available</span>';
   const primary = i.status === 'reserved' && rq.some(r => r.status === 'accepted') ? `<button type="button" class="btn sm" data-given="${+i.id}">${ic('check')}Mark as given</button>` : expired ? `<button type="button" class="btn sm" data-renew="${+i.id}">Show again</button>` : '';
   return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${ic(i.category)}</span>`}
    <div class="grow"><a class="title" href="#/item/${+i.id}">${esc(i.title)}</a><div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:3px">${pill}${i.status === 'available' && !expired ? `<span class="small">${rq.length ? plural(rq.length, 'person asked', 'people asked') : 'No requests yet'}</span>` : ''}</div>${i.hidden && i.hidden_note ? `<div class="small" style="margin-top:4px">Reason: ${esc(i.hidden_note)}</div>` : ''}${primary ? `<div class="acts">${primary}</div>` : ''}</div>
    ${i.status !== 'given' ? `<button type="button" class="icon-btn" style="box-shadow:none" data-menu="${+i.id}" aria-label="More options for ${esc(i.title)}">${ic('more')}</button>` : ''}</div>
     ${rq.map(r => { const chosen = r.status === 'accepted', no = [...rq].sort((a, b) => a.id - b.id).indexOf(r) + 1, name = esc(chosen ? r.name || 'Neighbour' : r.status === 'offered' ? 'A neighbour who needs this' : 'Neighbour ' + no); return `<div class="ask"><span class="avatar" style="width:36px;height:36px;cursor:default">${chosen ? avatarHtml(r.name, r.avatar) : ic('user')}</span><div class="grow"><div class="who">${name} <span class="small">${r.status === 'offered' ? 'offered' : 'asked'} ${ago(r.created_at)}</span></div>
      ${r.card ? `<div class="trustline">${ic(r.card.google ? 'verified' : 'user')}<span>${trustHtml(r.card, 'asker')}</span></div>` : ''}${r.note ? `<div class="msg">${esc(r.note)}</div>` : ''}
      <div class="acts">${r.status === 'accepted' ? `<a class="btn sm" href="#/chat/${+r.id}">${ic('chat')}Open chat</a><button type="button" class="linkbtn" data-cancel="${+r.id}">Cancel handover</button>` : r.status === 'offered' ? `<button type="button" class="linkbtn" data-cancel="${+r.id}">Take back my offer</button>` : i.status === 'available' ? `<button type="button" class="btn sm" data-acc="${+r.id}" data-name="${name}">Give to ${name}</button><button type="button" class="linkbtn" data-dec="${+r.id}">Not this time</button>` : ''}</div></div></div>`; }).join('')}
    </div>`;
  }).join('') || emptyState('You haven\u2019t given anything yet', 'That old bicycle could make someone\u2019s day.', '<a class="btn" href="#/give">Give an item</a>');
  const byId = Object.fromEntries(items.map(i => [i.id, i]));
  $$('[data-menu]', el).forEach(b => b.onclick = () => {
   const i = byId[b.dataset.menu], expired = new Date(i.expires_at) < new Date();
   sheet(`<h2>${esc(i.title)}</h2><div class="menu">
    <a href="#/edit/${+i.id}" data-act="close">${ic('edit')}Edit post</a>
    ${i.status === 'available' ? `<button type="button" id="m-out">${ic('gift')}I gave it outside Freelo</button>` : ''}
    ${i.status === 'reserved' && (i.requests || []).some(r => r.status === 'accepted') ? `<button type="button" id="m-given">${ic('check')}Mark as given</button>` : ''}
    ${i.status === 'available' && expired ? `<button type="button" id="m-renew">${ic('eye')}Show again for 30 days</button>` : ''}
    <a href="#/item/${+i.id}" data-act="close">${ic('eye')}View post</a>
    <button type="button" class="danger" id="m-del">${ic('trash')}Delete post</button></div>`);
   $('#m-out')?.addEventListener('click', async () => { dlg.close(); if (!await confirmBox('Given outside Freelo?', 'The post will close and anyone who asked will be told it is gone.', 'Yes, it is given')) return; await run(db.from('items').update({ status: 'given' }).eq('id', i.id)); toast('Thank you for giving'); celebrate(); again(); });
   $('#m-given')?.addEventListener('click', () => { dlg.close(); markGiven(i.id); });
   $('#m-renew')?.addEventListener('click', () => { dlg.close(); renew(i.id); });
   $('#m-del').onclick = async () => { dlg.close(); if (!await confirmBox('Delete this post?', 'This can not be undone. Anyone who asked for it will see it is gone.', 'Delete', true)) return; await run(db.from('items').delete().eq('id', i.id)); if (i.photos?.length) db.storage.from('photos').remove(i.photos); again(); };
  });
 } else if (tab === 'needs') {
  const list = await run(db.rpc('my_needs')) || [];
  stagger(el);
  el.innerHTML = (list.length ? `<p style="margin:0 0 12px"><a class="btn sm" href="#/ask">${ic('plus')}Ask for something</a></p>` : '') + list.map(n => {
   const expired = n.status === 'open' && new Date(n.expires_at) < new Date();
   const pill = n.hidden ? '<span class="pill no">Hidden by the Freelo team</span>' : expired ? '<span class="pill no">Hidden, 30 days passed</span>' : { open: n.offers?.length ? `<span class="pill">${plural(n.offers.length, 'offer', 'offers')} for you</span>` : '<span class="pill wait">Waiting for a giver</span>', matched: '<span class="pill">Someone has it for you</span>', met: '<span class="pill done">Received</span>', closed: '<span class="pill done">Closed</span>' }[n.status];
   return `<div class="row"><span class="thumb">${ic(n.category)}</span><div class="grow"><a class="title" href="#/need/${+n.id}">${esc(n.title)}</a><div style="margin-top:4px">${pill}</div>${n.hidden && n.hidden_note ? `<div class="small" style="margin-top:4px">Reason: ${esc(n.hidden_note)}</div>` : ''}
    ${(n.offers || []).map(o => { const src = photoUrl(o.photo); return `<div class="offer"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${ic(o.category)}</span>`}<div class="grow"><div class="small">Someone can give you</div><a class="title" href="#/item/${+o.item_id}">${esc(o.title)}</a><div class="small">${esc(o.condition)}, ${esc(o.area)}</div></div></div>${o.description ? `<p class="snip">${esc(o.description)}</p>` : ''}
     <div class="trustline">${ic(o.card?.google ? 'verified' : 'user')}<span>${trustHtml(o.card, 'giver')}</span></div><div class="acts"><button type="button" class="btn sm" data-yes="${+o.id}">Yes, I want it</button><button type="button" class="btn sm line" data-no="${+o.id}">No, thank you</button></div></div>`; }).join('')}
    <div class="acts">${n.chat ? `<a class="btn sm" href="#/chat/${+n.chat}">${ic('chat')}Open chat</a>` : ''}${expired ? `<button type="button" class="btn sm" data-nrenew="${+n.id}">Show again</button>` : ''}${n.status === 'open' && !n.hidden ? `<a class="btn sm line" href="#/ask/${+n.id}">Edit</a><button type="button" class="linkbtn" data-nclose="${+n.id}">I don't need it now</button>` : ''}${n.status !== 'matched' ? `<button type="button" class="linkbtn" data-ndel="${+n.id}">Delete</button>` : ''}</div></div></div>`;
  }).join('') || emptyState('You haven\u2019t asked for anything', 'Need a heater, books or a cot? Tell your neighbours. Nobody has to know why.', '<a class="btn" href="#/ask">Ask for something</a>');
 } else {
  const reqs = await run(db.from('requests').select('id,item_id,status,created_at, items(id,title,photos,status,area,city,category)').eq('user_id', user.id).neq('status', 'offered').order('created_at', { ascending: false }));
  stagger(el);
  el.innerHTML = reqs.map(r => {
   const src = photoUrl(r.items?.photos?.[0]);
   return `<div class="row">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${ic(r.items?.category)}</span>`}
   <div class="grow"><a class="title" href="#/item/${+r.item_id}">${esc(r.items?.title || 'Item')}</a><div class="small">${ic('pin')} ${esc(r.items?.area || '')}</div><div style="margin-top:4px">${PILL[r.status] || ''}</div>
    <div class="acts">${r.status === 'accepted' ? `<a class="btn sm" href="#/chat/${+r.id}">${ic('chat')}Open chat</a>` : ''}${r.status === 'pending' ? `<button type="button" class="linkbtn" data-cancel="${+r.id}">Cancel request</button>` : ''}</div></div></div>`;
  }).join('') || emptyState('You haven\u2019t asked for anything yet', 'Browse free items near you and ask for what you need.', '<a class="btn" href="#/">Browse free items</a>');
 }
 const again = () => { mine.keep = true; mine(); badges(); };
 const markGiven = async id => { if (!await confirmBox('Mark as given?', 'Only do this after the item was picked up.', 'Yes, it was picked up')) return; await run(db.from('items').update({ status: 'given' }).eq('id', id)); toast('Marked as given. Every act of goodness is charity.'); celebrate(); again(); };
 const renew = async id => { await run(db.from('items').update({ expires_at: new Date(Date.now() + 29.9 * 864e5).toISOString() }).eq('id', id)); toast('Your item is showing again'); again(); };
 $$('[data-acc]', el).forEach(b => b.onclick = async () => { if (!await confirmBox(`Give this to ${b.dataset.name}?`, 'They will be told, and a chat will open so you can agree on a public pickup place.', 'Yes, give it')) return; try { await run(db.rpc('accept_request', { r: +b.dataset.acc })); toast('Done. Now agree on a pickup in the chat.'); celebrate(); location.hash = '#/chat/' + b.dataset.acc; } catch { again(); } });
 $$('[data-dec]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Not this time?', 'They will see that the item went to someone else. No reason is shown.', 'Yes')) return; await run(db.rpc('decline_request', { r: +b.dataset.dec })); again(); });
 $$('[data-cancel]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Are you sure?', 'This cancels it, and closes the chat if one is open.', 'Yes, cancel', true)) return; await run(db.from('requests').delete().eq('id', +b.dataset.cancel)); again(); });
 $$('[data-given]', el).forEach(b => b.onclick = () => markGiven(+b.dataset.given));
 wireOffers(el, () => again());
 $$('[data-nrenew]', el).forEach(b => b.onclick = async () => { await run(db.from('needs').update({ expires_at: new Date(Date.now() + 29.9 * 864e5).toISOString() }).eq('id', +b.dataset.nrenew)); toast('Your need is showing again'); again(); });
 $$('[data-nclose]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Close this need?', 'Neighbours will not see it any more.', 'Yes, close it')) return; await run(db.from('needs').update({ status: 'closed' }).eq('id', +b.dataset.nclose)); again(); });
 $$('[data-ndel]', el).forEach(b => b.onclick = async () => { if (!await confirmBox('Delete this need?', 'This can not be undone.', 'Delete', true)) return; await run(db.from('needs').delete().eq('id', +b.dataset.ndel)); again(); });
 $$('[data-renew]', el).forEach(b => b.onclick = () => renew(+b.dataset.renew));
}

/* ---------- needs: people ask for something, someone who has it offers it ---------- */
const nst = { cat: '', q: '', page: 0 };
function needRow(n) {
 return `<a class="row need" href="#/need/${+n.id}"><span class="thumb">${ic(n.category)}</span><div class="grow"><b class="title">${esc(n.title)}</b>${n.details ? `<p class="snip">${esc(n.details)}</p>` : ''}<div class="small">${ic('pin')} ${esc(n.area)}, ${esc(n.city)}, ${ago(n.created_at)}</div></div>${ic('next')}</a>`;
}
function needs() {
 view(`<div class="needtop"><div><h1 class="t-page">Needed in ${esc(city || 'Pakistan')}</h1><p class="sub">Neighbours are asking for these. If you have one at home, you can make their day.</p></div>
  <a class="btn" href="#/ask">${ic('plus')}Ask for something</a></div>
 <form class="search" id="nf" role="search">${ic('search')}<input id="nq" type="search" maxlength="60" placeholder="Search needs" value="${esc(nst.q)}" aria-label="Search needs" enterkeyhint="search"><button class="btn sm">Search</button></form>
 <div class="chips citychips" id="cc" role="group" aria-label="City"></div>
 <div class="listhead" style="margin-top:12px"><select id="nc" aria-label="Category"><option value="">All categories</option>${opts(CATS, nst.cat)}</select></div>
 <div id="nl2">${'<div class="skel" style="aspect-ratio:5/1;margin-bottom:10px"></div>'.repeat(3)}</div><div class="more" id="nm"></div><div id="near"></div>`);
 $('#nf').onsubmit = e => { e.preventDefault(); nst.q = $('#nq').value.trim().slice(0, 60); $('#nq').blur(); loadNeeds(); };
 $('#nc').onchange = e => { nst.cat = e.target.value; loadNeeds(); };
 cityChips('needs'); loadNeeds();
}
async function loadNeeds(more = false) {
 nst.page = more ? nst.page + 1 : 0;
 const base = () => db.from('needs').select(NEED_COLS).eq('status', 'open').gt('expires_at', new Date().toISOString()).order('created_at', { ascending: false });
 const term = nst.q.replace(/[^\p{L}\p{N} -]/gu, ' ').trim();
 const pick = q => { if (nst.cat) q = q.eq('category', nst.cat); if (term) q = q.or(`title.ilike.*${term}*,details.ilike.*${term}*`); return q; };
 const q = pick(inCity(base())).range(nst.page * PAGE, nst.page * PAGE + PAGE - 1);
 const here = city, near = !more && city ? nearTo(city) : [];
 if (!more && $('#near')) $('#near').innerHTML = '';
 if (near.length) pick(base()).in('city', near).limit(12).then(({ data }) => { const n = $('#near'); if (n && city === here && data?.length) n.innerHTML = `<div class="listhead"><h2>Near ${esc(here)}</h2></div>${data.map(needRow).join('')}`; });
 let rows; try { rows = await run(q); } catch { rows = []; }
 const el = $('#nl2'); if (!el) return;
 const html = rows.map(needRow).join('');
 if (more) el.insertAdjacentHTML('beforeend', html);
 else { stagger(el); el.innerHTML = html || emptyState(term || nst.cat ? 'No needs found' : 'Nobody has asked yet', term || nst.cat ? 'Try another word or category.' : 'Need a heater, school books or a cot? Ask here. Your name is not shown.', '<a class="btn" href="#/ask">Ask for something</a>'); }
 $('#nm').innerHTML = rows.length === PAGE ? '<button class="btn line" type="button" id="nmb">Show more</button>' : '';
 $('#nmb')?.addEventListener('click', () => loadNeeds(true));
}
async function need(id) {
 view('<div class="form"><div class="skel" style="aspect-ratio:3/1;margin-top:20px"></div></div>');
 const [nr, cr] = await Promise.all([db.from('needs').select(NEED_COLS).eq('id', id).maybeSingle(), db.rpc('need_card', { n: id })]);
 const n = nr.data, card = cr.data;
 if (!n) return view(emptyState('This need is closed', 'Someone already helped, or it was removed.', '<a class="btn" href="#/needs">See other needs</a>'));
 const mine = !!card?.mine, open = n.status === 'open' && new Date(n.expires_at) > new Date();
 const ST = { matched: 'Someone already has this and is giving it.', met: 'This need was met. Alhamdulillah.', closed: 'This need is closed.' };
 const action = mine ? `<a class="btn" href="#/mine" id="tomine">Manage my need</a>${open ? `<a class="btn line" href="#/ask/${+n.id}">${ic('edit')}Edit</a>` : ''}` : open ? `<button class="btn" id="have" type="button">${ic('gift')}I have this</button>` : '';
 view(`<div class="form needpage"><a class="linkbtn backlink" href="#/needs">${ic('back')}All needs</a>
  <div class="needhead"><span class="ci">${ic(n.category)}</span><div><div class="small">Someone needs</div><h1>${esc(n.title)}</h1></div></div>
  <div class="where"><span>${ic('pin')}${esc(n.area)}, ${esc(n.city)}</span><span>${ic('clock')}${ago(n.created_at)}</span><span>${ic('tag')}${esc(n.category)}</span></div>
  ${n.details ? `<h2 class="t-sec" style="margin:16px 0 0">Details</h2><p class="desc">${esc(n.details)}</p>` : ''}
  ${card && !mine ? `<div class="trust"><span class="badge">${ic(card.google ? 'verified' : 'user')}</span><div><div class="t1">About this person</div><div class="t2">${trustHtml(card, 'asker')}</div></div></div>` : ''}
  ${mine ? `<div class="status">This is your need. ${open ? 'We will tell you when someone has it.' : ST[n.status] || 'It is hidden because 30 days passed.'}</div>` : open ? '' : `<div class="status no">${ST[n.status] || 'This need has expired.'}</div>`}
  <div class="actionbar">${action}<button class="icon-btn" id="share" type="button" aria-label="Share this need">${ic('share')}</button></div>
  <details class="safety"><summary>${ic('shield')}Give safely</summary><ul><li>Give only things that are safe to use, and be honest about any problem.</li><li>Meet in a public place in daylight.</li><li>Never send money. Freelo is for things only. Report anyone who asks for cash.</li></ul></details>
  ${mine ? '' : '<button class="linkbtn" id="rep" type="button">Report this need</button>'}
  ${profile?.is_admin ? adminBar('need', n) : ''}</div>`, { bar: innerWidth < 900 });
 $('#tomine')?.addEventListener('click', () => { tab = 'needs'; });
 $('#share').onclick = () => shareIt('Share this need', `Someone in ${n.area}, ${n.city} needs: ${n.title}. Do you have one at home?`, HOME + '#/need/' + n.id);
 $('#rep')?.addEventListener('click', () => report({ need_id: n.id }, 'need'));
 $('#have')?.addEventListener('click', () => haveIt(n));
 wireAdminBar(() => need(id));
}
async function haveIt(n) {
 if (!needLogin('Sign in to help this neighbour')) return;
 const { data: all } = await db.rpc('my_items'); const own = (all || []).filter(i => i.status === 'available' && !i.hidden && new Date(i.expires_at) > new Date()).slice(0, 20);
 if (!own?.length) { location.hash = '#/give/' + n.id; return; }
 sheet(`<h2>What are you giving?</h2><p class="sub">Choose an item you already posted, or add a new one. The person sees it first and says yes or no.</p>
  <div class="menu"><a href="#/give/${+n.id}" data-act="close">${ic('camera')}Add a new item</a>${own.map(i => { const src = photoUrl(i.photos?.[0]); return `<button type="button" data-own="${+i.id}">${src ? `<img alt="" src="${esc(src)}" class="mthumb">` : ic(i.category)}<span class="cut">${esc(i.title)}</span></button>`; }).join('')}</div>`);
 $$('[data-own]', dlg).forEach(b => b.onclick = async () => {
  const it = own.find(x => x.id === +b.dataset.own); dlg.close();
  if (!await confirmBox('Give this item?', `"${it.title}" will be kept for this person until they say yes or no. If they say yes, a chat opens.`, 'Yes, offer it')) return;
  try { await run(db.rpc('offer_need', { n: n.id, i: it.id })); offerSent(it.title); } catch { need(n.id); }
 });
}
async function ask(id) {
 if (!needLogin('Sign in to ask for something')) return view(emptyState('Ask for what you need', 'Sign in and tell your neighbours. Your name is not shown.', '<button class="btn" data-act="login" type="button">Sign in</button>'));
 let old = null;
 if (id) {
  const [a, b] = await Promise.all([db.from('needs').select(NEED_COLS).eq('id', id).maybeSingle(), db.rpc('need_card', { n: id })]);
  old = b.data?.mine ? a.data : null;
  if (!old || old.status !== 'open') return view(emptyState('You can not edit this need', 'It is closed, or it is not yours.', '<a class="btn" href="#/needs">See all needs</a>'));
 }
 const f = old ? { title: old.title, desc: old.details || '', cat: old.category, city: old.city, area: old.area } : { title: '', desc: '', cat: '', city: formCity(), area: '' };
 const paint = keep => {
  const list = AREAS[f.city] || [], other = f.area && !list.includes(f.area);
  view(`<div class="form"><h1 class="t-page">${old ? 'Edit your need' : 'What do you need?'}</h1><p class="sub">Your name is not shown. You don't have to say why you need it.</p>
   <label class="f" for="t">I need</label><input id="t" maxlength="80" placeholder="For example: room heater" value="${esc(f.title)}">
   <label class="f" for="d">Details (optional)</label><textarea id="d" rows="3" maxlength="800" placeholder="Size, type, or when you need it. Do not write your home address or phone number.">${esc(f.desc)}</textarea>
   <label class="f">Category</label><div class="catgrid" id="cg">${CATS.map(c => `<button type="button" data-c="${esc(c)}" aria-pressed="${f.cat === c}">${ic(c)}${esc(c)}</button>`).join('')}</div>
   <label class="f" for="ci">City</label><select id="ci">${opts(CITIES, f.city)}</select>
   <label class="f" for="a">Area or sector</label>${list.length ? `<select id="a"><option value="">Choose your area</option>${opts(list, other ? '' : f.area)}<option value="__other"${other ? ' selected' : ''}>Other area</option></select>` : ''}
   <input id="ao" maxlength="60" placeholder="Type your area" value="${esc(other || !list.length ? f.area : '')}"${list.length && !other ? ' hidden' : ''} style="margin-top:8px" aria-label="Your area">
   <div class="note"><b>Please remember:</b> ask for things, not money. No medicines, weapons, SIMs or documents. You can have 5 open needs at one time.</div></div>
   <div class="footbar"><div class="in"><a class="btn line" href="${old ? '#/mine' : '#/needs'}">Cancel</a><button class="btn" id="nx" type="button">${old ? 'Save changes' : 'Ask neighbours'}</button></div></div>`, { bar: true, keepScroll: keep });
  $('#t').oninput = e => f.title = e.target.value; $('#d').oninput = e => f.desc = e.target.value;
  $$('#cg button').forEach(b => b.onclick = () => { f.cat = b.dataset.c; $$('#cg button').forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#ci').onchange = e => { f.city = e.target.value; f.area = ''; paint(true); };
  $('#a')?.addEventListener('change', e => { const v = e.target.value; $('#ao').hidden = v !== '__other'; f.area = v === '__other' ? $('#ao').value.trim() : v; if (v === '__other') $('#ao').focus(); });
  $('#ao').oninput = e => f.area = e.target.value.trim();
  $('#nx').onclick = async e => {
   const b = e.target.closest('button'), title = f.title.trim();
   if (title.length < 3) { $('#t').focus(); return toast('Please write what you need'); }
   if (!f.cat) return toast('Please choose a category');
   if (!f.area || f.area.length < 2) return toast('Please choose or type your area');
   b.disabled = true;
   const row = { title, details: f.desc.trim() || null, category: f.cat, city: f.city, area: f.area.slice(0, 60) };
   try {
    if (old) { await run(db.from('needs').update(row).eq('id', old.id)); toast('Changes saved'); location.hash = '#/need/' + old.id; return; }
    const r = await run(db.from('needs').insert(row).select('id').single());
    view(`<div class="success"><svg class="flybox" viewBox="0 0 240 200" aria-hidden="true">${ART().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg><h1>Your neighbours can see it now</h1><p class="sub">When someone has ${esc(title)}, we will tell you. You look at it first and say yes or no. Your name stays hidden until you say yes.</p>
     <div class="actions" style="justify-content:center"><a class="btn" href="#/need/${+r.id}">View my need</a><a class="btn line" href="#/needs">See all needs</a></div></div>`);
    celebrate(); askAlerts();
   } catch { b.disabled = false; }
  };
 };
 paint();
}

/* ---------- chats ---------- */
async function chats() {
 if (!needLogin('Sign in to see your chats')) return view(emptyState('Your chats live here', 'When a giver chooses you, or you choose someone, a chat opens here.', '<button class="btn" data-act="login" type="button">Sign in</button>'));
 const first = !$('#chatlist');
 if (first) view(`<h1 class="t-page">Chats</h1><p class="sub">A chat opens when a giver chooses someone for an item.</p><div id="chatlist"><div class="skel" style="aspect-ratio:5/1"></div></div>`);
 let rows; try { rows = await run(db.rpc('my_chats')); } catch { rows = []; }
 const el = $('#chatlist'); if (!el) return; if (first) stagger(el);
 el.innerHTML = rows.map(c => {
  const last = c.last_at ? (c.last_mine ? 'You: ' : '') + (c.last_image ? 'Sent a photo' : esc(c.last_body)) : (c.i_am_giver ? 'Say salam and suggest a public place.' : 'The giver chose you. Say salam!');
  return `<a class="row chatrow" href="#/chat/${+c.request_id}"><span class="avatar">${avatarHtml(c.other_name, c.other_avatar)}</span>
   <div class="grow"><b>${esc(c.other_name)}</b><div class="line2">${c.i_am_giver ? 'Giving' : 'Receiving'}: ${esc(c.item_title)}</div><div class="last ${+c.unread ? 'new' : ''}">${last}</div></div>
   <div class="side"><span class="small">${c.last_at ? ago(c.last_at) : ''}</span>${+c.unread ? `<span class="unread">${+c.unread}</span>` : ''}${c.item_status === 'given' ? '<span class="pill done">Given</span>' : ''}</div></a>`;
 }).join('') || emptyState('No chats yet', 'Ask for an item you need, or give something away. When someone is chosen, the chat appears here.', '<a class="btn" href="#/">Browse free items</a>');
}
const signed = {};
async function chatImg(path) {
 if (!CHAT_RE.test(path || '')) return '';
 if (signed[path]) return signed[path];
 const { data } = await db.storage.from('chat').createSignedUrl(path, 3600);
 return (signed[path] = data?.signedUrl || '');
}
async function chat(id) {
 if (!needLogin('Sign in to open your chats')) return;
 const r = (await db.from('requests').select('id,status, items(id,title,photos,status,area,city)').eq('id', id).maybeSingle()).data;
 if (!r || r.status !== 'accepted') return view(emptyState('This chat is closed', 'The handover was cancelled or the item went to someone else.', '<a class="btn" href="#/chats">Back to chats</a>'));
 const [person, thanks] = await Promise.all([db.rpc('chat_peer', { r: id }), db.from('thanks').select('request_id').eq('request_id', id)]);
 const other = person.data || { name: 'Neighbour' }, giver = !!other.giver, otherId = other.id;
 const given = r.items.status === 'given', thanked = (thanks.data || []).length > 0;
 const noteOff = store.get('freelo-chatnote');
 view(`<div class="chat"><header><a href="#/chats" class="icon-btn" aria-label="Back to chats">${ic('back')}</a>
   <span class="avatar">${avatarHtml(other.name, other.avatar)}</span>
   <div class="who"><b>${esc(other.name)}</b><a href="#/item/${+r.items.id}">${giver ? 'Giving' : 'Receiving'}: ${esc(r.items.title)}</a></div>
   <button type="button" class="icon-btn" id="menu" aria-label="Chat options">${ic('more')}</button></header>
  ${given ? '' : noteOff ? '' : `<div class="cnote" id="cnote">${ic('shield')}Meet in public, in daylight. Never send money.<button type="button" id="cnx" aria-label="Hide tip">${ic('x')}</button></div>`}
  ${given && !giver && !thanked ? `<div class="thanksbar" id="tb">${ic('heart')}<span>Got the item? Say thank you to ${esc(other.name)}.</span><button class="btn sm honey" id="ty" type="button">Say thanks</button></div>` : ''}
  ${given && (giver || thanked) ? `<div class="cnote">${ic('check')}This item was handed over. Thank you for sharing.</div>` : ''}
  <div class="msgs" id="msgs" aria-live="polite"></div>
  <div class="quick" id="quick">${(giver ? ['Assalam o Alaikum!', `Can you come to ${r.items.area}?`, 'What time suits you?', 'I am here now'] : ['Assalam o Alaikum!', 'When can I pick it up?', 'Where should we meet?', 'JazakAllah, I am on my way']).map(t => `<button type="button">${esc(t)}</button>`).join('')}</div>
  <form class="composer" id="cf"><button type="button" class="icon-btn" id="pic" aria-label="Send a photo">${ic('camera')}</button><button type="button" class="icon-btn" id="loc" aria-label="Share a meeting point">${ic('pin')}</button>
   <input id="m" maxlength="500" placeholder="Write a message" aria-label="Message" autocomplete="off"><button class="icon-btn send" aria-label="Send">${ic('send')}</button>
   <input type="file" id="cfile" accept="image/*" class="sr"></form></div>`);
 const box = $('#msgs');
 let last = '', loaded = false;
 const bodyHtml = m => {
  const t = String(m.body || '');
  const mm = t.match(/^Meeting point: (https:\/\/\S+)$/);
  if (mm && MAP_RE.test(mm[1])) return `<a class="map" href="${esc(mm[1])}" target="_blank" rel="noopener noreferrer">${ic('pin')}Meeting point, open in Maps</a>`;
  return esc(t);
 };
 const add = m => {
  if (box.querySelector(`[data-id="${+m.id}"]`)) return;
  $('.empty-chat', box)?.remove();
  const day = new Date(m.created_at).toDateString();
  if (day !== last) { last = day; box.insertAdjacentHTML('beforeend', `<div class="day">${esc(day === new Date().toDateString() ? 'Today' : new Date(m.created_at).toLocaleDateString())}</div>`); }
  box.insertAdjacentHTML('beforeend', `<div class="bubble ${m.sender === user.id ? 'me' : ''}${loaded ? ' new' : ''}" data-id="${+m.id}">${m.image ? `<img alt="Photo in chat" data-img="${esc(m.image)}">` : bodyHtml(m)}<time>${clock(m.created_at)}</time></div>`);
  if (m.image) chatImg(m.image).then(u => { const im = box.querySelector(`[data-id="${+m.id}"] img`); if (im && u) { im.src = u; im.onload = () => box.scrollTop = box.scrollHeight; im.onclick = () => modal(`<img alt="Photo in chat" src="${esc(u)}" style="border-radius:12px;width:100%"><div class="actions"><button class="btn line wide" data-act="close" type="button">Close</button></div>`); } });
  box.scrollTop = box.scrollHeight;
 };
 const rows = await run(db.from('messages').select('*').eq('request_id', id).order('id'));
 if (!rows.length) box.innerHTML = `<p class="sub empty-chat" style="text-align:center;margin:auto;max-width:30ch">${giver ? 'You chose ' + esc(other.name) + '. Say salam and suggest a public pickup place.' : esc(other.name) + ' chose you. Say salam and agree on a public place and time.'}</p>`;
 rows.forEach(add); loaded = true;
 db.rpc('mark_seen', { r: id }).then(badges);
 chan = db.channel('c' + id).on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'messages', filter: `request_id=eq.${+id}` }, p => { add(p.new); db.rpc('mark_seen', { r: id }); }).subscribe();
 const send = async (body, image = null) => { body = body.trim().slice(0, 500); if (!body) return; const m = await run(db.from('messages').insert({ request_id: id, body, image }).select().single()); add(m); };
 $('#cf').onsubmit = async e => { e.preventDefault(); const v = $('#m').value; $('#m').value = ''; try { await send(v); } catch { $('#m').value = v; } };
 $$('#quick button').forEach(b => b.onclick = () => { $('#m').value = b.textContent; $('#m').focus(); });
 $('#cnx')?.addEventListener('click', () => { store.set('freelo-chatnote', '1'); $('#cnote').remove(); });
 $('#pic').onclick = () => $('#cfile').click();
 $('#cfile').onchange = async e => {
  const file = e.target.files[0]; e.target.value = ''; if (!file) return;
  try {
   const blob = await squash(file), path = `${+id}/${user.id}/${Date.now()}-${rnd()}.jpg`;
   toast('Sending photo...');
   await run(db.storage.from('chat').upload(path, blob, { contentType: 'image/jpeg' }));
   await send('Photo', path);
  } catch (err) { if (err?.message && !err.status) toast(nice(err.message)); }
 };
 $('#loc').onclick = async () => {
  if (!await confirmBox('Share a meeting point?', 'Use this when you are standing at the public place where you want to meet, like a market or a mosque gate. Don\u2019t share your home.', 'Share where I am now')) return;
  if (!navigator.geolocation) return toast('Location is not available on this device');
  navigator.geolocation.getCurrentPosition(async p => {
   const url = `https://www.google.com/maps?q=${p.coords.latitude.toFixed(5)},${p.coords.longitude.toFixed(5)}`;
   try { await send('Meeting point: ' + url); } catch {}
  }, () => toast('Could not get your location. Please allow location and try again.'), { enableHighAccuracy: true, timeout: 12000 });
 };
 $('#ty')?.addEventListener('click', () => {
  sheet(`<h2>Say thank you</h2><p class="sub">A short thank you means a lot. ${esc(other.name)} will see it, and it adds to their giver card.</p>
   <form id="tf"><textarea id="tn" rows="2" maxlength="200" placeholder="Optional: JazakAllah, my son loves the bicycle"></textarea><div class="actions"><button class="btn honey wide">${ic('heart')}Send thanks</button></div></form>`);
  $('#tf').onsubmit = async e => { e.preventDefault(); try { await run(db.rpc('say_thanks', { r: id, note: $('#tn').value.trim() || null })); dlg.close(); celebrate(); toast('Thank you sent'); $('#tb')?.remove(); } catch {} };
 });
 $('#menu').onclick = () => {
  sheet(`<h2>${esc(other.name)}</h2><div class="menu">
   ${giver && r.items.status === 'reserved' ? `<button type="button" id="o-given">${ic('check')}Mark as given (picked up)</button>` : ''}
   <a href="#/item/${+r.items.id}" data-act="close">${ic('eye')}View the item</a>
   ${!given ? `<button type="button" id="o-cancel" class="danger">${ic('x')}${giver ? 'Cancel handover' : 'I no longer need it'}</button>` : ''}
   <button type="button" id="o-block" class="danger">${ic('block')}Block ${esc(other.name)}</button>
   <button type="button" id="o-report">${ic('flag')}Report this person</button></div>`);
  $('#o-given')?.addEventListener('click', async () => { dlg.close(); await run(db.from('items').update({ status: 'given' }).eq('id', r.items.id)); toast('Marked as given. Every act of goodness is charity.'); celebrate(); chat(id); });
  $('#o-cancel')?.addEventListener('click', async () => { dlg.close(); if (!await confirmBox('Cancel this handover?', giver ? 'The item will be available for others again.' : 'The giver will be able to choose someone else.', 'Yes, cancel', true)) return; await run(db.from('requests').delete().eq('id', id)); toast('Cancelled'); location.hash = '#/chats'; });
  $('#o-block').onclick = async () => { dlg.close(); if (!await confirmBox(`Block ${other.name}?`, 'You will not see each other\u2019s items and can not message each other. You can unblock from your profile.', 'Block', true)) return; try { await run(db.from('blocks').insert({ blocker: user.id, blocked: otherId })); toast('Blocked'); location.hash = '#/chats'; } catch {} };
  $('#o-report').onclick = () => report({ request_id: +id }, 'person');
 };
}

/* ---------- profile ---------- */
async function prof() {
 if (!needLogin()) return view(emptyState('Sign in to see your profile', 'Your name, city and settings live here.', '<button class="btn" data-act="login" type="button">Sign in</button>'));
 const p = profile || {}, gPhoto = safeImg(user.user_metadata?.avatar_url || user.user_metadata?.picture);
 const ps = await pushState();
 view(`<div class="me-head"><span class="avatar">${avatarHtml(p.name, p.avatar)}</span><div><h1 class="t-page" style="margin:0">${esc(p.name || 'You')}</h1><div class="sub">${esc(user.email || '')}</div></div></div>
  <form class="settings" id="pf" style="padding:4px 16px 16px"><label class="f" for="n">First name</label><input id="n" maxlength="30" required value="${esc(p.name)}">
   <label class="f" for="pc">Your city</label><select id="pc">${opts(CITIES, formCity())}</select>
   <div class="actions"><button class="btn">Save</button></div></form>
  <div class="settings">
   ${gPhoto ? `<div class="setrow">${ic('user')}<div class="grow"><b>Show my Google photo</b><small>Off by default. Only people you share an item with see it.</small></div><label class="switch"><input type="checkbox" id="sp"${p.show_photo ? ' checked' : ''} aria-label="Show my Google photo"><span></span></label></div>` : ''}
   ${ps !== 'no' ? `<div class="setrow">${ic('bell')}<div class="grow"><b>Alerts</b><small>When someone asks, chooses you, or sends a message</small></div><label class="switch"><input type="checkbox" id="pu"${ps === 'on' ? ' checked' : ''} aria-label="Alerts"><span></span></label></div>` : ''}
   ${canInstall() ? `<button type="button" class="setrow" id="in" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${ic('download')}<div class="grow"><b>Add Freelo to your phone</b><small>Opens like an app from your Home Screen</small></div>${ic('next')}</button>` : ''}
   <button type="button" class="setrow" id="bl" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${ic('block')}<div class="grow"><b>Blocked people</b><small>See or unblock</small></div>${ic('next')}</button>
   ${p.is_admin ? `<a class="setrow" href="#/admin">${ic('shield')}<div class="grow"><b>Admin dashboard</b><small>Posts, needs, people and reports</small></div>${+badgeData.reports ? `<span class="count">${+badgeData.reports}</span>` : ''}${ic('next')}</a>` : ''}
  </div>
  <div class="settings">
   <a class="setrow" href="#/why">${ic('book')}<div class="grow"><b>Why we give</b></div>${ic('next')}</a>
   <a class="setrow" href="#/rules">${ic('shield')}<div class="grow"><b>Rules and safety</b></div>${ic('next')}</a>
   <a class="setrow" href="/privacy.html">${ic('info')}<div class="grow"><b>Privacy policy</b></div>${ic('next')}</a>
   <button type="button" class="setrow" id="out" style="width:100%;border:0;background:none;text-align:left;cursor:pointer;font:inherit">${ic('logout')}<div class="grow"><b>Sign out</b></div></button>
  </div>
  <p style="margin:20px 0 30px"><button type="button" class="linkbtn" id="del" style="color:var(--red)">Delete my account</button></p>`);
 $('#pf').onsubmit = async e => { e.preventDefault(); const name = $('#n').value.trim().slice(0, 30); if (!name) return; await run(db.from('profiles').update({ name, city: $('#pc').value, onboarded: true }).eq('id', user.id)); await loadProfile(); toast('Saved'); prof(); };
 $('#sp')?.addEventListener('change', async e => { const on = e.target.checked; try { await run(db.from('profiles').update({ show_photo: on, avatar: on ? gPhoto : null }).eq('id', user.id)); await loadProfile(); toast(on ? 'Your photo is shown to people you share with' : 'Your photo is hidden'); prof(); } catch { e.target.checked = !on; } });
 $('#pu')?.addEventListener('change', async e => { if (e.target.checked) { if (!await pushOn()) e.target.checked = false; } else pushOff(); });
 $('#in')?.addEventListener('click', install);
 $('#bl').onclick = async () => {
  const rows = (await db.from('blocks').select('blocked,created_at').eq('blocker', user.id)).data || [];
  sheet(`<h2>Blocked people</h2>${rows.length ? `<div class="menu">${rows.map((b, n) => `<button type="button" data-ub="${esc(b.blocked)}">${ic('block')}Person ${n + 1}, blocked ${ago(b.created_at)}<span style="margin-left:auto" class="small">Unblock</span></button>`).join('')}</div>` : '<p class="sub">You haven\u2019t blocked anyone.</p>'}`);
  $$('[data-ub]', dlg).forEach(b => b.onclick = async () => { await run(db.from('blocks').delete().eq('blocker', user.id).eq('blocked', b.dataset.ub)); dlg.close(); toast('Unblocked'); });
 };
 $('#out').onclick = async () => { await pushOff().catch(() => {}); await db.auth.signOut(); toast('Signed out'); location.hash = '#/'; };
 $('#del').onclick = async () => {
  if (!await confirmBox('Delete your account?', 'Everything you posted and all your chats will be removed. This can not be undone.', 'Delete for ever', true)) return;
  try {
   const { data: files } = await db.rpc('my_files');
   for (const b of ['photos', 'chat']) { const n = (files || []).filter(f => f.b === b).map(f => f.n); if (n.length) await db.storage.from(b).remove(n); }
   await pushOff().catch(() => {});
   await run(db.rpc('delete_me'));
   await db.auth.signOut(); toast('Your account was deleted'); location.hash = '#/';
  } catch {}
 };
}

/* ---------- admin: every call is checked again on the server ---------- */
const ad = { tab: 'home', kind: 'item', filter: 'all', q: '', off: 0, pf: 'all', pq: '', poff: 0, done: false, dk: 'item', dq: '', doff: 0 };
const WHY = ['Asking for money', 'Banned item', 'Scam or fake', 'Rude or unsafe', 'Wrong or unclear photo', 'Duplicate post'];
function askWhy(title, text, okText, danger = false, needText = false) {
 return new Promise(res => {
  sheet(`<h2>${esc(title)}</h2><p class="sub">${esc(text)}</p><form id="wy">${needText ? '' : `<div class="seg" id="wc">${WHY.map(w => `<button type="button" data-k="${w}" aria-pressed="false">${w}</button>`).join('')}</div>`}
   <textarea id="wt" rows="3" maxlength="200" placeholder="${needText ? 'Write your message' : 'Reason (the person will see it)'}" style="margin-top:12px"${needText ? ' required' : ''}></textarea>
   <div class="actions"><button class="btn ${danger ? 'danger' : ''}">${esc(okText)}</button><button class="btn line" type="button" id="wx">Cancel</button></div></form>`);
  let done = false; const end = v => { if (done) return; done = true; dlg.close(); res(v); };
  $$('#wc button', dlg).forEach(b => b.onclick = () => { $('#wt').value = b.dataset.k; $$('#wc button', dlg).forEach(x => x.setAttribute('aria-pressed', x === b)); });
  $('#wy').onsubmit = e => { e.preventDefault(); end($('#wt').value.trim()); };
  $('#wx').onclick = () => end(null);
  const form = $('#wy'), onClose = () => { if (dlg.open && form.isConnected) return; dlg.removeEventListener('close', onClose); if (!done) { done = true; res(null); } };
  dlg.addEventListener('close', onClose);
 });
}
const ACT = {
 item_hide: ['Hide this post?', 'Nobody will see it, but it is not deleted. You can show it again.', 'Hide post'],
 item_delete: ['Delete this post?', 'It is removed for everyone, with its chats. This can not be undone.', 'Delete post', true],
 need_hide: ['Hide this need?', 'Nobody will see it. You can show it again.', 'Hide need'],
 need_delete: ['Delete this need?', 'This can not be undone.', 'Delete need', true],
 user_block: ['Block this person?', 'All their posts are hidden, and they can not post, ask or chat.', 'Block person', true],
 user_warn: ['Send a message', 'The person sees it as a message from the Freelo team.', 'Send', false, true]
};
const DONE = { item_hide: 'Post hidden', item_show: 'Post is showing again', item_delete: 'Post deleted', need_hide: 'Need hidden', need_show: 'Need is showing again', need_delete: 'Need deleted', user_block: 'Person blocked', user_unblock: 'Person unblocked', user_warn: 'Message sent', report_done: 'Report closed' };
async function adminAct(act, target, after, rep = null) {
 let why = null;
 if (ACT[act]) { why = await askWhy(...ACT[act]); if (why === null) return; }
 try {
  const r = await run(db.rpc('admin_act', { act, target: String(target), reason: why || null, report: rep }));
  if (act === 'item_delete' && r?.photos?.length) db.storage.from('photos').remove(r.photos).then(() => {});
  toast(DONE[act] || 'Done'); badges(); after(act);
 } catch {}
}
function adminBar(kind, x) {
 return `<div class="adminbar"><b>${ic('shield')}Admin</b><div class="acts">${x.hidden ? `<button type="button" class="btn sm soft" data-ab="${kind}_show" data-x="${+x.id}">Show again</button>` : `<button type="button" class="btn sm line" data-ab="${kind}_hide" data-x="${+x.id}">Hide</button>`}<button type="button" class="btn sm danger" data-ab="${kind}_delete" data-x="${+x.id}">Delete</button></div></div>`;
}
function wireAdminBar(again) { $$('[data-ab]').forEach(b => b.onclick = () => adminAct(b.dataset.ab, b.dataset.x, act => act.endsWith('_delete') ? (location.hash = act.startsWith('need') ? '#/needs' : '#/') : again())); }
const wireActs = (el, again) => $$('[data-do]', el).forEach(b => b.onclick = () => adminAct(b.dataset.do, b.dataset.x, again, b.dataset.r ? +b.dataset.r : null));

async function admin() {
 if (!profile?.is_admin) return view(emptyState('Admins only', 'This page is for the Freelo team.'));
 const T = [['home', 'Overview'], ['reports', 'Reports'], ['posts', 'Posts'], ['deleted', 'Deleted'], ['people', 'People'], ['log', 'History']];
 view(`<h1 class="t-page">Admin dashboard</h1><div class="tabsw scroll" role="group" aria-label="Admin sections">${T.map(([k, n]) => `<button type="button" data-at="${k}" aria-pressed="${ad.tab === k}">${n}${k === 'reports' && +badgeData.reports ? ` <span class="count">${+badgeData.reports}</span>` : ''}</button>`).join('')}</div><div id="ab"><div class="skel" style="aspect-ratio:4/1"></div></div>`, { keepScroll: admin.keep });
 admin.keep = false;
 $$('[data-at]').forEach(b => b.onclick = () => { ad.tab = b.dataset.at; admin.keep = true; admin(); });
 const el = $('#ab');
 try { await ({ home: adHome, reports: adReports, posts: adPosts, deleted: adDeleted, people: adPeople, log: adLog }[ad.tab])(el); }
 catch { if (el.isConnected) el.innerHTML = '<p class="sub">Could not load this section. Check your internet and open it again.</p>'; }
}
const reAdmin = () => { admin.keep = true; admin(); };
async function adHome(el) {
 const o = await run(db.rpc('admin_overview')); if (!el.isConnected) return;
 const jump = (label, n, to, warn) => `<button type="button" class="stat${warn && n ? ' warn' : ''}" data-j="${to}"><b>${+n}</b><span>${label}</span></button>`;
 const top = Math.max(1, ...o.days.map(d => Math.max(+d.users, +d.posts)));
 el.innerHTML = `<div class="stats">
   ${jump('Open reports', o.reports, 'reports', true)}${jump('Posts to check', o.check, 'posts:item:check', true)}
   ${jump('People', o.users, 'people:all')}${jump('Items available', o.available, 'posts:item:live')}
   ${jump('Open needs', o.needs, 'posts:need:live')}${jump('Items given', o.given, 'posts:item:done')}
   ${jump('Reserved now', o.reserved, 'posts:item:busy')}${jump('Blocked people', o.blocked, 'people:blocked')}</div>
  <p class="sub">Last 7 days: ${plural(+o.users7, 'new person', 'new people')}, ${plural(+o.items7, 'new item', 'new items')}. In total: ${plural(+o.requests, 'request', 'requests')}, ${plural(+o.messages, 'chat message', 'chat messages')}, ${plural(+o.thanks, 'thank you', 'thank yous')}, ${plural(+o.met, 'need met', 'needs met')}.</p>
  <div class="settings pad"><h2 class="t-sec">Last 14 days</h2><div class="bars" role="img" aria-label="New people and new posts per day, last 14 days">${o.days.map(d => `<div class="bar" title="${esc(d.d)}: ${+d.users} new people, ${+d.posts} new posts"><i class="u" style="height:${+d.users / top * 100}%"></i><i class="p" style="height:${+d.posts / top * 100}%"></i></div>`).join('')}</div>
   <div class="small barfoot"><span>${esc(o.days[0].d)}</span><span class="key"><i class="u"></i>New people <i class="p"></i>New posts and needs</span><span>Today</span></div><p class="small" style="margin:6px 0 0">Highest day: ${top}</p></div>
  ${o.cities.length ? `<div class="settings pad"><h2 class="t-sec">Busiest cities</h2>${o.cities.map(c => `<div class="cityrow"><span>${esc(c.city)}</span><b>${+c.n}</b></div>`).join('')}</div>` : ''}
  <form class="settings pad" id="an"><h2 class="t-sec">Announcement for everyone</h2><p class="sub">Shows on the home page. ${o.site ? 'One is showing now until ' + esc(new Date(o.site.until).toLocaleDateString()) + '.' : 'Nothing is showing now.'}</p>
   <textarea id="ant" rows="2" maxlength="200" placeholder="For example: Winter drive this week. Please give one warm jacket." aria-label="Announcement">${esc(o.site?.body || '')}</textarea>
   <label class="f" for="and">Show for</label><select id="and"><option value="1">1 day</option><option value="3" selected>3 days</option><option value="7">7 days</option><option value="30">30 days</option></select>
   <div class="actions"><button class="btn">Show it</button>${o.site ? '<button class="btn line" type="button" id="anx">Remove it</button>' : ''}</div></form>`;
 $$('[data-j]', el).forEach(b => b.onclick = () => { const [t, a, c] = b.dataset.j.split(':'); ad.tab = t; if (t === 'posts') { ad.kind = a; ad.filter = c; ad.q = ''; } if (t === 'people') { ad.pf = a; ad.pq = ''; } if (t === 'reports') ad.done = false; admin(); });
 const say = async body => { try { await run(db.rpc('admin_act', { act: 'announce', target: $('#and').value, reason: body })); toast(body ? 'Everyone can see it now' : 'Announcement removed'); reAdmin(); } catch {} };
 $('#an').onsubmit = e => { e.preventDefault(); const v = $('#ant').value.trim(); if (!v) return toast('Write the announcement first'); say(v); };
 $('#anx')?.addEventListener('click', () => say(null));
}
async function adReports(el) {
 const list = await run(db.rpc('admin_reports', { done: ad.done })); if (!el.isConnected) return;
 el.innerHTML = `<div class="chips"><button type="button" data-d="" aria-pressed="${!ad.done}">Open</button><button type="button" data-d="1" aria-pressed="${ad.done}">Closed</button></div>` + (list.map(r => {
  const kind = r.need_id ? 'need' : r.item_id ? 'item' : '', src = photoUrl(r.photo);
  return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${ic(r.request_id ? 'chat' : 'flag')}</span>`}<div class="grow">
    ${kind ? `<a class="title" href="#/${kind}/${+(r.need_id || r.item_id)}">${esc(r.subject || 'Post')}</a>` : `<b>${esc(r.subject || 'Deleted post')}</b>`}
    <div class="msg">${esc(r.reason)}</div>
    <div class="small">About ${r.name ? `<b>${esc(r.name)}</b> (${esc(r.email)}), reported ${plural(+r.total, 'time', 'times')} in total${r.blocked ? ', blocked' : ''}` : r.who ? esc(r.who) + ', account deleted' : 'a deleted account'}</div>${r.copy_body ? `<div class="small"><b>Text of the deleted post:</b> ${esc(r.copy_body)}</div>` : ''}
    <div class="small">Sent by ${esc(r.by_name || 'a deleted account')}${r.by_email ? ` (${esc(r.by_email)})` : ''}, ${ago(r.created_at)}. ${r.by_total ? plural(+r.by_total, 'report', 'reports') + ' from them so far.' : ''}</div>
    ${r.outcome ? `<div class="small"><b>Result:</b> ${esc(r.outcome)}</div>` : ''}</div></div>
   <div class="acts">${r.request_id ? `<button type="button" class="btn sm soft" data-chat="${+r.id}">Read chat</button>` : ''}
    ${!r.resolved && kind && !r.request_id ? `${r.hidden ? `<button type="button" class="btn sm line" data-do="${kind}_show" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Post is fine, show again</button>` : `<button type="button" class="btn sm line" data-do="${kind}_hide" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Hide post</button>`}<button type="button" class="btn sm danger" data-do="${kind}_delete" data-x="${+(r.need_id || r.item_id)}" data-r="${+r.id}">Delete post</button>` : ''}
    ${!r.resolved && r.uid ? `<button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(r.uid)}" data-r="${+r.id}">Warn</button>${r.blocked || r.is_admin ? '' : `<button type="button" class="btn sm danger" data-do="user_block" data-x="${esc(r.uid)}" data-r="${+r.id}">Block person</button>`}` : ''}
    ${r.resolved ? '' : `<button type="button" class="linkbtn" data-do="report_done" data-x="${+r.id}">No action needed</button>`}</div></div>`;
 }).join('') || emptyState(ad.done ? 'No closed reports yet' : 'No open reports', ad.done ? 'Reports you finish appear here.' : 'All clear.'));
 $$('[data-d]', el).forEach(b => b.onclick = () => { ad.done = !!b.dataset.d; reAdmin(); });
 $$('[data-chat]', el).forEach(b => b.onclick = async () => {
  const m = await run(db.rpc('admin_chat', { report: +b.dataset.chat }));
  modal(`<h2>Reported chat</h2><p class="sub">Opening this is saved in History. Use it only to check the report.</p><div class="achat">${m.map(x => `<div class="${x.reported ? 'rep' : ''}"><b>${esc(x.name)}${x.reported ? ' (reported)' : ''}</b> <span class="small">${new Date(x.created_at).toLocaleString()}</span><br>${esc(x.body)}</div>`).join('') || '<p class="sub">No messages in this chat.</p>'}</div><div class="actions"><button class="btn wide" data-act="close" type="button">Close</button></div>`);
 });
 wireActs(el, reAdmin);
}
async function adPosts(el, more = false) {
 if (!more) ad.off = 0;
 const list = await run(db.rpc('admin_posts', { kind: ad.kind, q: ad.q, filter: ad.filter, off: ad.off })); if (!el.isConnected) return;
 const F = [['all', 'All'], ['live', 'Showing'], ['check', 'To check'], ['reported', 'Reported'], ['hidden', 'Hidden'], ['busy', 'Reserved'], ['done', 'Finished']], k = ad.kind;
 const rows = list.map(i => { const src = photoUrl(i.photo); return `<div class="row giverow"><div class="rhead">${src ? `<img class="thumb" alt="" src="${esc(src)}">` : `<span class="thumb">${ic(i.category)}</span>`}<div class="grow"><a class="title" href="#/${k}/${+i.id}">${esc(i.title)}</a>
   ${i.body ? `<p class="snip">${esc(i.body)}</p>` : ''}
   <div class="pills"><span class="pill ${i.hidden ? 'no' : ['given', 'met', 'closed'].includes(i.status) ? 'done' : ''}">${i.hidden ? 'hidden' : i.expired && ['available', 'open'].includes(i.status) ? 'expired' : esc(i.status)}</span>${i.flag ? '<span class="pill wait">Mentions money or a phone number</span>' : ''}${+i.reports ? `<span class="pill no">${plural(+i.reports, 'report', 'reports')}</span>` : ''}${i.blocked ? '<span class="pill no">person blocked</span>' : ''}</div>
   <div class="small">${esc(i.area)}, ${esc(i.city)}, ${ago(i.created_at)}</div><div class="small">By ${esc(i.name)} (${esc(i.email)})</div>${i.chosen ? `<div class="small"><b>${k === 'item' ? 'Owner chose' : 'Getting it from'}:</b> ${esc(i.chosen)}</div>` : ''}</div></div>
   <div class="acts">${whoBtn(k, i.id, i.asks, i.title)}${i.hidden ? `<button type="button" class="btn sm soft" data-do="${k}_show" data-x="${+i.id}">Show again</button>` : `<button type="button" class="btn sm line" data-do="${k}_hide" data-x="${+i.id}">Hide</button>`}<button type="button" class="btn sm danger" data-do="${k}_delete" data-x="${+i.id}">Delete</button><button type="button" class="linkbtn" data-who="${esc(i.email)}">See this person</button></div></div>`; }).join('');
 if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
 else {
  el.innerHTML = `<div class="chips"><button type="button" data-k="item" aria-pressed="${k === 'item'}">Items</button><button type="button" data-k="need" aria-pressed="${k === 'need'}">Needs</button></div>
   <form class="search" id="as">${ic('search')}<input id="aq" type="search" maxlength="60" placeholder="Title, name, email or city" value="${esc(ad.q)}" aria-label="Search posts"><button class="btn sm">Search</button></form>
   <div class="chips">${F.map(([v, n]) => `<button type="button" data-f="${v}" aria-pressed="${ad.filter === v}">${n}</button>`).join('')}</div><div id="pl">${rows || emptyState('Nothing here', 'Try another filter or search.')}</div><div class="more" id="pm"></div>`;
  $$('[data-k]', el).forEach(b => b.onclick = () => { ad.kind = b.dataset.k; adPosts(el); });
  $$('[data-f]', el).forEach(b => b.onclick = () => { ad.filter = b.dataset.f; adPosts(el); });
  $('#as').onsubmit = e => { e.preventDefault(); ad.q = $('#aq').value.trim(); adPosts(el); };
 }
 $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
 $('#pmb')?.addEventListener('click', () => { ad.off += 30; adPosts(el, true); });
 $$('[data-who]', el).forEach(b => b.onclick = () => { ad.tab = 'people'; ad.pf = 'all'; ad.pq = b.dataset.who; admin(); });
 wireHist(el); wireActs(el, () => adPosts(el));
}
/* who asked for an item, who offered for a need, and who was chosen */
const whoBtn = (k, id, n, title) => `<button type="button" class="btn sm soft" data-hist="${k}:${+id}" data-t="${esc(title)}">${k === 'item' ? plural(+n, 'request', 'requests') : plural(+n, 'offer', 'offers')}</button>`;
const wireHist = el => $$('[data-hist]', el).forEach(b => b.onclick = () => { const [k, id] = b.dataset.hist.split(':'); adHist(k, +id, b.dataset.t); });
const EV = { asked: 'Asked for it', chosen: 'Chosen by the owner', offered: 'Item was offered to them', offer_yes: 'Said yes to the offer', offer_no: 'Said no to the offer', offer_back: 'Owner took the offer back', offer_ended: 'Offer ended, the need was closed', declined: 'Not chosen by the owner', closed: 'Item went to someone else', withdrew: 'Took the request back', cancel_taker: 'Cancelled after being chosen', cancel_giver: 'Owner cancelled the handover' };
const EVN = { asked: 'Asked for this item', chosen: 'Owner chose this person', offered: 'Offered', offer_yes: 'The person said yes to', offer_no: 'The person said no to', offer_back: 'Took back the offer of', offer_ended: 'Offer ended, the need was closed:', cancel_taker: 'The person cancelled', cancel_giver: 'Cancelled giving', declined: 'Not chosen', closed: 'Item was given to someone else:' };
const when = t => new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true });
async function adHist(k, id, title) {
 let ev; try { ev = await run(db.rpc('admin_history', { kind: k, pid: id })); } catch { return; }
 const item = k === 'item', by = new Map();
 ev.forEach(e => { const u = item ? e.who : e.giver; if (!by.has(u)) by.set(u, { name: item ? e.name : e.giver_name, email: item ? e.email : e.giver_email, on: false, ev: [] }); const p = by.get(u); p.ev.push(e); if (['chosen', 'offer_yes'].includes(e.kind)) p.on = true; if (['cancel_taker', 'cancel_giver', 'withdrew', 'declined'].includes(e.kind)) p.on = false; });
 const people = [...by.values()].sort((a, b) => b.on - a.on);
 modal(`<h2>${item ? 'Who asked' : 'Who offered help'}</h2><p class="sub">${esc(title)}</p><div class="achat">${people.map(p => `<div class="${p.on ? 'pick' : ''}"><b>${esc(p.name)}</b>${p.on ? ` <span class="pill">${item ? 'Chosen' : 'Accepted'}</span>` : ''}<div class="small cut">${esc(p.email)}</div>${p.ev.map(e => `<div class="small">${item ? EV[e.kind] || esc(e.kind) : `${EVN[e.kind] || esc(e.kind)}${e.item_title && !['asked', 'chosen', 'declined'].includes(e.kind) ? ' "' + esc(e.item_title) + '"' : ''}`}: ${when(e.at)}</div>`).join('')}</div>`).join('') || `<p class="sub">${item ? 'Nobody has asked for this yet.' : 'Nobody has offered help yet.'}</p>`}</div><div class="actions"><button class="btn wide" data-act="close" type="button">Close</button></div>`);
}
async function adDeleted(el, more = false) {
 if (!more) ad.doff = 0;
 const k = ad.dk, list = await run(db.rpc('admin_deleted', { kind: k, q: ad.dq, off: ad.doff })); if (!el.isConnected) return;
 const rows = list.map(i => `<div class="row giverow"><div class="rhead"><span class="thumb">${ic(i.category)}</span><div class="grow"><b>${esc(i.title)}</b>
   ${i.body ? `<p class="snip">${esc(i.body)}</p>` : ''}
   <div class="pills"><span class="pill no">${i.by_team ? 'Deleted by the Freelo team' : 'Deleted by the owner'}</span><span class="pill done">was ${esc(i.status)}</span></div>
   <div class="small">${esc(i.area)}, ${esc(i.city)}</div><div class="small">Posted: ${when(i.posted_at)}</div><div class="small">Deleted: ${when(i.deleted_at)}</div><div class="small">By ${esc(i.name)} (${esc(i.email)})</div></div></div>
   <div class="acts">${whoBtn(k, i.post_id, i.asks, i.title)}<button type="button" class="linkbtn" data-who="${esc(i.email)}">See this person</button></div></div>`).join('');
 if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
 else {
  el.innerHTML = `<p class="sub">Posts deleted in the last 90 days. Photos are not kept.</p><div class="chips"><button type="button" data-k="item" aria-pressed="${k === 'item'}">Items</button><button type="button" data-k="need" aria-pressed="${k === 'need'}">Needs</button></div>
   <form class="search" id="as">${ic('search')}<input id="aq" type="search" maxlength="60" placeholder="Title, name, email or city" value="${esc(ad.dq)}" aria-label="Search deleted posts"><button class="btn sm">Search</button></form>
   <div id="pl">${rows || emptyState('Nothing here', 'Posts deleted from now on will show here.')}</div><div class="more" id="pm"></div>`;
  $$('[data-k]', el).forEach(b => b.onclick = () => { ad.dk = b.dataset.k; adDeleted(el); });
  $('#as').onsubmit = e => { e.preventDefault(); ad.dq = $('#aq').value.trim(); adDeleted(el); };
 }
 $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
 $('#pmb')?.addEventListener('click', () => { ad.doff += 30; adDeleted(el, true); });
 $$('[data-who]', el).forEach(b => b.onclick = () => { ad.tab = 'people'; ad.pf = 'all'; ad.pq = b.dataset.who; admin(); });
 wireHist(el);
}
async function adPeople(el, more = false) {
 if (!more) ad.poff = 0;
 const list = await run(db.rpc('admin_people', { q: ad.pq, filter: ad.pf, off: ad.poff })); if (!el.isConnected) return;
 const F = [['all', 'All'], ['givers', 'Givers'], ['reported', 'Reported'], ['blocked', 'Blocked']];
 const rows = list.map(p => `<div class="row giverow"><div class="rhead"><span class="avatar" style="cursor:default">${initial(p.name)}</span><div class="grow"><b>${esc(p.name)}</b><div class="small cut">${esc(p.email)}</div>
   <div class="pills">${p.is_admin ? '<span class="pill">Admin</span>' : ''}${p.blocked ? '<span class="pill no">Blocked</span>' : ''}${+p.reports ? `<span class="pill no">Reported ${plural(+p.reports, 'time', 'times')}</span>` : ''}${+p.warned ? `<span class="pill wait">${plural(+p.warned, 'team message', 'team messages')}</span>` : ''}</div>
   <div class="small">${p.city ? esc(p.city) + ', ' : ''}joined ${ago(p.created_at)}${p.last_sign_in_at ? ', last sign-in ' + ago(p.last_sign_in_at) : ''}</div>
   <div class="small">${plural(+p.items, 'item posted', 'items posted')}, ${+p.given} given, ${+p.received} received, ${plural(+p.needs, 'need', 'needs')}</div></div></div>
   ${p.is_admin ? '' : `<div class="acts"><button type="button" class="btn sm line" data-do="user_warn" data-x="${esc(p.id)}">Message</button>${p.blocked ? `<button type="button" class="btn sm soft" data-do="user_unblock" data-x="${esc(p.id)}">Unblock</button>` : `<button type="button" class="btn sm danger" data-do="user_block" data-x="${esc(p.id)}">Block</button>`}<button type="button" class="linkbtn" data-posts="${esc(p.email)}">See posts</button></div>`}</div>`).join('');
 if (more) $('#pl').insertAdjacentHTML('beforeend', rows);
 else {
  el.innerHTML = `<form class="search" id="as">${ic('search')}<input id="aq" type="search" maxlength="60" placeholder="Name, email or city" value="${esc(ad.pq)}" aria-label="Search people"><button class="btn sm">Search</button></form>
   <div class="chips">${F.map(([v, n]) => `<button type="button" data-f="${v}" aria-pressed="${ad.pf === v}">${n}</button>`).join('')}</div><div id="pl">${rows || emptyState('Nobody here', 'Try another filter or search.')}</div><div class="more" id="pm"></div>`;
  $$('[data-f]', el).forEach(b => b.onclick = () => { ad.pf = b.dataset.f; adPeople(el); });
  $('#as').onsubmit = e => { e.preventDefault(); ad.pq = $('#aq').value.trim(); adPeople(el); };
 }
 $('#pm').innerHTML = list.length === 30 ? '<button type="button" class="btn line" id="pmb">Show more</button>' : '';
 $('#pmb')?.addEventListener('click', () => { ad.poff += 30; adPeople(el, true); });
 $$('[data-posts]', el).forEach(b => b.onclick = () => { ad.tab = 'posts'; ad.kind = 'item'; ad.filter = 'all'; ad.q = b.dataset.posts; admin(); });
 wireActs(el, () => adPeople(el));
}
async function adLog(el) {
 const list = await run(db.rpc('admin_log_list')); if (!el.isConnected) return;
 el.innerHTML = '<p class="sub">Everything admins do is saved here.</p>' + (list.length ? `<div class="settings">${list.map(l => `<div class="setrow"><div class="grow"><b>${esc(l.action)}</b>${l.target ? ': ' + esc(l.target) : ''}${l.detail ? `<small>${esc(l.detail)}</small>` : ''}<small>${esc(l.name || '')}, ${ago(l.at)}</small></div></div>`).join('')}</div>` : emptyState('No actions yet', 'When you hide, delete, warn or block, it shows here.'));
}

/* ---------- static pages ---------- */
function why() {
 view(`<article class="prose"><h1 class="t-page">Why we give</h1>
 <p>Freelo is built on a simple idea from our faith and our culture: what you don't use can change someone's day. These words from the Holy Quran and the Hadith remind us why giving matters, and how to give with respect.</p>
 ${SLIDES.map(s => `<aside class="ayah"><div class="small" style="font-weight:700">${s.kind === 'Quran' ? 'From the Holy Quran' : 'From the Hadith'}</div>${s.ar ? `<div class="ar" lang="ar">${s.ar}</div>` : ''}<p style="margin:0">${esc(s.mean)}</p><div class="ref">${esc(s.ref)}</div></aside>`).join('')}
 <p class="small">English meanings are simple explanations, not word-for-word translations. Please check with a scholar for detailed understanding.</p>
 <p><a class="btn" href="#/give">Give an item</a></p></article>`);
}
function rules() {
 view(`<article class="prose"><h1 class="t-page">Rules and safety</h1>
 <h2>How Freelo works</h2><ul><li>Everything on Freelo is free. Posts asking for money are removed, also in the Needs tab.</li><li>People ask for an item. The giver chooses one person, and a chat opens between them.</li><li>If you can't find what you need, ask for it in the Needs tab. Someone who has it can offer it to you. You see the item first, and a chat opens only if you say yes.</li><li>Nobody has to explain why they need something.</li><li>Each person can receive up to 5 items a month, so things reach more people.</li><li>Posts are hidden after 30 days unless the giver shows them again.</li></ul>
 <h2>Not allowed</h2><p>Medicines, drugs, tobacco, alcohol, weapons and fireworks, ID cards, SIMs and bank cards, stolen, fake or pirated items, wild animals, and anything illegal in Pakistan.</p>
 <h2>For givers</h2><ul><li>Be honest about defects. Never give anything unsafe.</li><li>Don't share your home address in the post. Agree on a public place in the chat.</li><li>Give with respect. Don't photograph people or post about them. The Quran teaches us not to ruin charity by reminding people of it or hurting them (Al-Baqarah 2:264).</li></ul>
 <h2>For receivers</h2><ul><li>Items are given as they are, with no guarantee from Freelo or the giver. Check every item yourself, especially electronics, appliances, baby items and food.</li><li>Only ask for what you really need, and come on time.</li><li>Cancel your request if you no longer need it, so someone else can get it.</li></ul>
 <h2>Staying safe</h2><ul><li>You can report any post or person. The Freelo team checks every report, and can read a chat only when someone in it reports it.</li><li>Meet in a public place in daylight and bring someone with you.</li><li>Never send money, even for "delivery". Report anyone who asks.</li><li>Your photo is hidden unless you turn it on. You can block anyone from the chat.</li><li>Only share a meeting point when you are at a public place, never your home.</li></ul>
 <p>Read our <a href="/privacy.html">privacy policy</a>.</p>
 <p><a class="btn" href="#/">Start browsing</a></p></article>`);
}

/* ---------- router ---------- */
function route() { const h = (location.hash.split('#')[1] || '').split('?')[0]; const [, name = '', id = ''] = h.split('/'); return { name: name || 'browse', id: id.replace(/\D/g, '') }; }
function go() {
 const { name, id } = route();
 const nav = name === 'item' || name === 'edit' ? '' : name === 'need' || name === 'ask' ? 'needs' : name === 'offers' ? 'mine' : name;
 $$('[data-nav]').forEach(a => { a.classList.toggle('on', a.dataset.nav === nav); if (a.dataset.nav === nav) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
 document.body.classList.toggle('in-chat', name === 'chat');
 if (dlg.open) dlg.close();
 const pages = { browse, item: () => item(+id), give: () => give(+id), needs, need: () => need(+id), ask: () => ask(+id), edit: () => edit(+id), mine, offers: () => { tab = 'needs'; mine(); }, chats, chat: () => chat(+id), profile: prof, admin, rules, why };
 (pages[name] || browse)();
 app.focus({ preventScroll: true });
}
addEventListener('hashchange', go);
async function afterAuth() {
 await loadProfile();
 let back = ''; try { back = sessionStorage.getItem('freelo-back') || ''; if (user) sessionStorage.removeItem('freelo-back'); } catch {}
 if (user && back && back !== location.hash) { location.hash = back; return; }
 go();
}
paintCity(); paintMe();
db.auth.getSession().then(async ({ data }) => {
 user = data.session?.user || null; ready = true;
 if (location.search) history.replaceState(null, '', location.pathname + location.hash);
 await afterAuth();
});
db.auth.onAuthStateChange((ev, s) => {
 if (!ready || ev === 'INITIAL_SESSION') return;
 const was = user?.id; user = s?.user || null;
 if (user && dlg.open) dlg.close();
 if (was !== user?.id) { if (live && !user) { db.removeChannel(live); live = null; } setTimeout(afterAuth); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && user) badges(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('/sw.js').catch(() => {});
