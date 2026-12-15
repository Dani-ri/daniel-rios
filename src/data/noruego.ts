// Apuntes de noruego: gramática y vocabulario, con la traducción al inglés y al español.
// La página /notas/noruego (y /en/notes/norwegian) se genera a partir de aquí.
// Para añadir un ejemplo, copia una entrada y cambia los textos. Las reglas admiten HTML sencillo (<em>, <strong>, <br>).

import type { L } from '../i18n/ui';

export interface Ejemplo { no: string; en: string; es: string; lead?: L; tag?: L; note?: L }
export interface Regla { id: string; title: L; rule: L; examples: Ejemplo[] }
export interface Palabra { word: L; no: string; sentence: string; en: string; es: string }
export interface Vocabulario { id: string; title: L; entries: Palabra[] }

export const gramatica: Regla[] = [
  {
    "id": "rule-1",
    "title": {
      "en": "1. Verb Conjugation: The Present Tense (Presens)",
      "es": "1. Conjugación verbal: el presente (presens)"
    },
    "rule": {
      "en": "In Norwegian, verbs are not conjugated according to the subject (I, you, he, we, etc.). The present tense is generally formed by taking the infinitive of the verb and adding <em>-r</em>. Exceptions exist (e.g., å være -> er).",
      "es": "En noruego los verbos no se conjugan según el sujeto (yo, tú, él, nosotros…). El presente se forma, en general, añadiendo <em>-r</em> al infinitivo. Hay excepciones (por ejemplo, å være → er)."
    },
    "examples": [
      {
        "no": "Selv om det regner kraftig, løper hun til togstasjonen hver eneste morgen.",
        "en": "Even though it is raining heavily, she runs to the train station every single morning.",
        "es": "Aunque llueve con fuerza, ella corre a la estación de tren todas las mañanas."
      },
      {
        "no": "Vi leser internasjonale aviser fordi det er viktig å holde seg oppdatert på globale hendelser.",
        "en": "We read international newspapers because it is important to stay informed about global events.",
        "es": "Leemos periódicos internacionales porque es importante estar al día de lo que pasa en el mundo."
      },
      {
        "no": "Jeg spiser frokost klokken åtte hver dag før jeg drar til universitetet.",
        "en": "I eat breakfast at eight o'clock every day before I go to the university.",
        "es": "Desayuno a las ocho todos los días antes de ir a la universidad."
      },
      {
        "no": "Han jobber som ingeniør i et stort internasjonalt selskap.",
        "en": "He works as an engineer in a large international company.",
        "es": "Trabaja como ingeniero en una gran empresa internacional."
      },
      {
        "no": "De snakker norsk veldig bra nå etter å ha bodd i Oslo i to år.",
        "en": "They speak Norwegian very well now after having lived in Oslo for two years.",
        "es": "Ahora hablan noruego muy bien después de haber vivido dos años en Oslo."
      }
    ]
  },
  {
    "id": "rule-2",
    "title": {
      "en": "2. The Past Tense (Preteritum)",
      "es": "2. El pasado (preteritum)"
    },
    "rule": {
      "en": "The past tense is used to describe completed actions. Regular verbs fall into four main groups, typically adding <em>-et</em>, <em>-te</em>, <em>-de</em>, or <em>-dde</em> to the stem. Irregular verbs undergo a vowel change (Strong verbs).",
      "es": "El pasado describe acciones terminadas. Los verbos regulares se reparten en cuatro grupos y suelen añadir <em>-et</em>, <em>-te</em>, <em>-de</em> o <em>-dde</em> a la raíz. Los irregulares (verbos fuertes) cambian de vocal."
    },
    "examples": [
      {
        "no": "Etter at de fullførte det vanskelige prosjektet, reiste de til fjells for en velfortjent ferie.",
        "en": "After they finished the difficult project, they traveled to the mountains for a well-deserved vacation.",
        "es": "Cuando terminaron el difícil proyecto, se fueron a la montaña a disfrutar de unas merecidas vacaciones."
      },
      {
        "no": "Jeg skrev et langt brev til bestemoren min mens jeg ventet på det forsinkede flyet.",
        "en": "I wrote a long letter to my grandmother while I waited for the delayed flight.",
        "es": "Escribí una larga carta a mi abuela mientras esperaba el vuelo retrasado."
      },
      {
        "no": "Vi reiste til Spania i fjor sommer og badet hver dag.",
        "en": "We traveled to Spain last summer and swam every day.",
        "es": "Viajamos a España el verano pasado y nos bañábamos todos los días."
      },
      {
        "no": "Hun kjøpte en ny bil i går fordi den gamle var ødelagt.",
        "en": "She bought a new car yesterday because the old one was broken.",
        "es": "Ayer se compró un coche nuevo porque el viejo estaba estropeado."
      },
      {
        "no": "Gutten spilte fotball hele kvelden med vennene sine i parken.",
        "en": "The boy played football all evening with his friends in the park.",
        "es": "El chico jugó al fútbol toda la tarde con sus amigos en el parque."
      }
    ]
  },
  {
    "id": "rule-3",
    "title": {
      "en": "3. Conditional Sentences (Kondisjonalis)",
      "es": "3. Oraciones condicionales (kondisjonalis)"
    },
    "rule": {
      "en": "Conditionals are formed to express hypothetical situations.<br> - <strong>Type 1 (Real):</strong> Hvis + Present, Future (skal/vil).<br> - <strong>Type 2 (Unreal Present):</strong> Hvis + Past tense, Past modal (ville/skulle) + infinitive.<br> - <strong>Type 3 (Unreal Past):</strong> Hvis + Past Perfect (hadde + participle), Past modal perfect (ville ha + participle).",
      "es": "Las condicionales expresan situaciones hipotéticas.<br> - <strong>Tipo 1 (real):</strong> Hvis + presente, futuro (skal/vil).<br> - <strong>Tipo 2 (irreal en presente):</strong> Hvis + pasado, modal en pasado (ville/skulle) + infinitivo.<br> - <strong>Tipo 3 (irreal en pasado):</strong> Hvis + pluscuamperfecto (hadde + participio), modal en pasado perfecto (ville ha + participio)."
    },
    "examples": [
      {
        "no": "Hvis du studerer hardt hver dag, vil du bestå den vanskelige eksamenen med utmerkede karakterer.",
        "en": "If you study hard every day, you will pass the difficult exam with excellent grades.",
        "es": "Si estudias mucho todos los días, aprobarás el examen difícil con muy buenas notas.",
        "tag": {
          "en": "Type 1",
          "es": "Tipo 1"
        }
      },
      {
        "no": "Hvis det regner i morgen, blir vi hjemme og ser på en film.",
        "en": "If it rains tomorrow, we will stay home and watch a movie.",
        "es": "Si mañana llueve, nos quedaremos en casa viendo una película.",
        "tag": {
          "en": "Type 1",
          "es": "Tipo 1"
        }
      },
      {
        "no": "Hvis jeg hadde en million dollar, ville jeg kjøpe en stor hytte ved fjorden og pensjonere meg umiddelbart.",
        "en": "If I had a million dollars, I would buy a large cabin by the fjord and retire immediately.",
        "es": "Si tuviera un millón de dólares, me compraría una cabaña grande junto al fiordo y me jubilaría ya.",
        "tag": {
          "en": "Type 2",
          "es": "Tipo 2"
        }
      },
      {
        "no": "Hvis vi hadde dratt tidligere, ville vi ha rukket toget til Bergen.",
        "en": "If we had left earlier, we would have caught the train to Bergen.",
        "es": "Si hubiéramos salido antes, habríamos llegado a tiempo al tren a Bergen.",
        "tag": {
          "en": "Type 3",
          "es": "Tipo 3"
        }
      },
      {
        "no": "Hvis hun hadde visst sannheten, ville hun aldri ha akseptert tilbudet hans.",
        "en": "If she had known the truth, she would never have accepted his offer.",
        "es": "Si hubiera sabido la verdad, nunca habría aceptado su oferta.",
        "tag": {
          "en": "Type 3",
          "es": "Tipo 3"
        }
      }
    ]
  },
  {
    "id": "rule-4",
    "title": {
      "en": "4. Sentence Structure: The V2 Rule (V2-regelen)",
      "es": "4. Orden de la oración: la regla V2 (V2-regelen)"
    },
    "rule": {
      "en": "Norwegian is a V2 language. This means the conjugated verb MUST ALWAYS be the second element in a main clause, regardless of what starts the sentence. If a sentence starts with an adverb, time expression, or a subordinate clause, the subject and verb must invert.",
      "es": "El noruego es una lengua V2: el verbo conjugado tiene que ser SIEMPRE el segundo elemento de la oración principal, empiece como empiece. Si la oración empieza por un adverbio, una expresión de tiempo o una subordinada, el sujeto y el verbo se invierten."
    },
    "examples": [
      {
        "no": "Vanligvis drikker han svart kaffe, men i dag foretrakk han en kopp grønn te.",
        "en": "Usually, he drinks black coffee, but today he preferred a cup of green tea.",
        "es": "Normalmente toma café solo, pero hoy ha preferido una taza de té verde.",
        "note": {
          "en": "adverb → verb → subject",
          "es": "adverbio → verbo → sujeto"
        }
      },
      {
        "no": "Fordi det begynte å bli utrolig mørkt ute, bestemte vi oss for å slå på alle lysene i huset.",
        "en": "Because it was getting incredibly dark outside, we decided to turn on all the lights in the house.",
        "es": "Como fuera empezaba a estar muy oscuro, decidimos encender todas las luces de la casa.",
        "note": {
          "en": "subordinate clause → verb → subject",
          "es": "subordinada → verbo → sujeto"
        }
      },
      {
        "no": "I morgen skal vi reise til Oslo for å besøke familien vår.",
        "en": "Tomorrow we will travel to Oslo to visit our family.",
        "es": "Mañana viajaremos a Oslo para visitar a nuestra familia.",
        "note": {
          "en": "time expression → verb → subject",
          "es": "expresión de tiempo → verbo → sujeto"
        }
      },
      {
        "no": "Heldigvis fant jeg nøklene mine til slutt under sofaen.",
        "en": "Fortunately, I found my keys eventually under the couch.",
        "es": "Por suerte, al final encontré las llaves debajo del sofá.",
        "note": {
          "en": "adverb → verb → subject",
          "es": "adverbio → verbo → sujeto"
        }
      },
      {
        "no": "Etter middagen liker hun å lese en bok i stuen.",
        "en": "After dinner, she likes to read a book in the living room.",
        "es": "Después de cenar le gusta leer un libro en el salón.",
        "note": {
          "en": "prepositional phrase → verb → subject",
          "es": "complemento con preposición → verbo → sujeto"
        }
      }
    ]
  },
  {
    "id": "rule-5",
    "title": {
      "en": "5. Nouns: definite and indefinite forms",
      "es": "5. Sustantivos: forma definida e indefinida"
    },
    "rule": {
      "en": "Norwegian nouns have three genders: Masculine (<em>en</em>), Feminine (<em>ei/en</em>), and Neuter (<em>et</em>). To make a noun definite (\"the\" instead of \"a/an\"), the article is attached to the end of the word as a suffix.",
      "es": "Los sustantivos noruegos tienen tres géneros: masculino (<em>en</em>), femenino (<em>ei/en</em>) y neutro (<em>et</em>). Para la forma definida («el/la» en lugar de «un/una»), el artículo se añade al final de la palabra como sufijo."
    },
    "examples": [
      {
        "no": "Han har en bil. Bilen er veldig rask.",
        "en": "He has a car. The car is very fast.",
        "es": "Tiene un coche. El coche es muy rápido.",
        "lead": {
          "en": "en bil / bilen",
          "es": "en bil / bilen"
        },
        "note": {
          "en": "masculine",
          "es": "masculino"
        }
      },
      {
        "no": "Vi kjøpte et hus. Huset er gammelt og trenger reparasjoner.",
        "en": "We bought a house. The house is old and needs repairs.",
        "es": "Compramos una casa. La casa es vieja y necesita reformas.",
        "lead": {
          "en": "et hus / huset",
          "es": "et hus / huset"
        },
        "note": {
          "en": "neuter",
          "es": "neutro"
        }
      },
      {
        "no": "Jeg ser ei jente i hagen. Jenta leker med en ball.",
        "en": "I see a girl in the garden. The girl is playing with a ball.",
        "es": "Veo a una chica en el jardín. La chica está jugando con una pelota.",
        "lead": {
          "en": "ei jente / jenta",
          "es": "ei jente / jenta"
        },
        "note": {
          "en": "feminine",
          "es": "femenino"
        }
      },
      {
        "no": "De har en stor hund. Hunden bjeffer høyt om natten.",
        "en": "They have a big dog. The dog barks loudly at night.",
        "es": "Tienen un perro grande. El perro ladra fuerte por la noche.",
        "lead": {
          "en": "en hund / hunden",
          "es": "en hund / hunden"
        },
        "note": {
          "en": "masculine",
          "es": "masculino"
        }
      },
      {
        "no": "Jeg spiser et eple. Eplet smaker veldig godt og søtt.",
        "en": "I am eating an apple. The apple tastes very good and sweet.",
        "es": "Me estoy comiendo una manzana. La manzana está muy buena y dulce.",
        "lead": {
          "en": "et eple / eplet",
          "es": "et eple / eplet"
        },
        "note": {
          "en": "neuter",
          "es": "neutro"
        }
      }
    ]
  },
  {
    "id": "rule-6",
    "title": {
      "en": "6. Adjective declension",
      "es": "6. Concordancia del adjetivo"
    },
    "rule": {
      "en": "Adjectives must agree with the gender and number of the noun they describe. Usually, you add a <em>-t</em> for neuter nouns, and an <em>-e</em> for plural and definite nouns.",
      "es": "El adjetivo concuerda en género y número con el sustantivo. Por lo general se añade <em>-t</em> con los neutros y <em>-e</em> en plural y en la forma definida."
    },
    "examples": [
      {
        "no": "En stor bil. Et stort hus. To store biler.",
        "en": "A big car. A big house. Two big cars.",
        "es": "Un coche grande. Una casa grande. Dos coches grandes.",
        "lead": {
          "en": "stor / stort / store",
          "es": "stor / stort / store"
        }
      },
      {
        "no": "Den store bilen kjørte forbi oss i høy fart.",
        "en": "The big car drove past us at high speed.",
        "es": "El coche grande nos adelantó a toda velocidad.",
        "lead": {
          "en": "Den store bilen",
          "es": "Den store bilen"
        },
        "note": {
          "en": "Definite form takes the \"-e\" ending",
          "es": "la forma definida lleva la terminación «-e»"
        }
      },
      {
        "no": "Jeg har en ny telefon, et nytt bord og to nye bøker.",
        "en": "I have a new phone, a new table, and two new books.",
        "es": "Tengo un teléfono nuevo, una mesa nueva y dos libros nuevos.",
        "lead": {
          "en": "ny / nytt / nye",
          "es": "ny / nytt / nye"
        }
      },
      {
        "no": "Det er en fin dag. Været er fint. Blomstene er fine.",
        "en": "It is a nice day. The weather is nice. The flowers are nice.",
        "es": "Hace un día bonito. El tiempo es bueno. Las flores son bonitas.",
        "lead": {
          "en": "fin / fint / fine",
          "es": "fin / fint / fine"
        }
      },
      {
        "no": "Det fine huset på hjørnet er endelig til salgs.",
        "en": "The nice house on the corner is finally for sale.",
        "es": "La casa bonita de la esquina por fin está en venta.",
        "lead": {
          "en": "Det fine huset",
          "es": "Det fine huset"
        }
      }
    ]
  },
  {
    "id": "rule-7",
    "title": {
      "en": "7. Modal verbs",
      "es": "7. Verbos modales"
    },
    "rule": {
      "en": "Modal verbs (kan, vil, må, skal, bør) are used to express ability, will, necessity, or future intention. Crucially, they are followed by the infinitive of the next verb <em>without</em> the infinitive marker \"å\" (to).",
      "es": "Los verbos modales (kan, vil, må, skal, bør) expresan capacidad, voluntad, obligación o intención futura. Lo importante: el verbo que les sigue va en infinitivo <em>sin</em> la partícula «å»."
    },
    "examples": [
      {
        "no": "Jeg må gå til tannlegen i morgen tidlig for å sjekke tennene mine.",
        "en": "I must go to the dentist tomorrow morning to check my teeth.",
        "es": "Tengo que ir al dentista mañana por la mañana a revisarme los dientes.",
        "lead": {
          "en": "må (must)",
          "es": "må (tener que)"
        },
        "note": {
          "en": "Notice it is \"gå\", not \"å gå\"",
          "es": "fíjate: «gå», no «å gå»"
        }
      },
      {
        "no": "Kan du hjelpe meg med disse tunge posene?",
        "en": "Can you help me with these heavy bags?",
        "es": "¿Puedes ayudarme con estas bolsas tan pesadas?",
        "lead": {
          "en": "kan (can)",
          "es": "kan (poder)"
        }
      },
      {
        "no": "Jeg vil reise til Nord-Norge neste år for å se nordlyset.",
        "en": "I want to travel to Northern Norway next year to see the northern lights.",
        "es": "Quiero viajar al norte de Noruega el año que viene para ver la aurora boreal.",
        "lead": {
          "en": "vil (want to/will)",
          "es": "vil (querer)"
        }
      },
      {
        "no": "Vi skal spise middag klokken seks, så ikke kom for sent.",
        "en": "We will eat dinner at six o'clock, so don't be late.",
        "es": "Vamos a cenar a las seis, así que no llegues tarde.",
        "lead": {
          "en": "skal (shall/will)",
          "es": "skal (ir a, futuro)"
        }
      },
      {
        "no": "Du bør sove mer hvis du er trøtt og sliten hver dag.",
        "en": "You should sleep more if you are tired and exhausted every day.",
        "es": "Deberías dormir más si estás cansado y agotado todos los días.",
        "lead": {
          "en": "bør (should/ought to)",
          "es": "bør (debería)"
        }
      }
    ]
  }
];

export const vocabulario: Vocabulario[] = [
  {
    "id": "adjectives",
    "title": {
      "en": "Adjectives in Context",
      "es": "Adjetivos en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "black",
          "es": "negro"
        },
        "no": "svart",
        "sentence": "Han kjøpte en ny, svart dress fordi han skulle i et formelt bryllup.",
        "en": "He bought a new, black suit because he was going to a formal wedding.",
        "es": "Se compró un traje negro nuevo porque iba a una boda formal."
      },
      {
        "word": {
          "en": "blue",
          "es": "azul"
        },
        "no": "blå",
        "sentence": "Den blå himmelen var helt skyfri da vi endelig nådde toppen av fjellet.",
        "en": "The blue sky was completely cloudless when we finally reached the top of the mountain.",
        "es": "El cielo azul estaba completamente despejado cuando por fin llegamos a la cima de la montaña."
      },
      {
        "word": {
          "en": "brown",
          "es": "marrón"
        },
        "no": "brun",
        "sentence": "Den store, brune bjørnen forsvant raskt inn i den tette skogen.",
        "en": "The large, brown bear disappeared quickly into the dense forest.",
        "es": "El gran oso pardo desapareció rápidamente en el bosque espeso."
      },
      {
        "word": {
          "en": "gray",
          "es": "gris"
        },
        "no": "grå",
        "sentence": "Himmelen ble plutselig grå, og vi forsto at stormen nærmet seg.",
        "en": "The sky suddenly turned gray, and we understood that the storm was approaching.",
        "es": "De repente el cielo se volvió gris y entendimos que se acercaba la tormenta."
      },
      {
        "word": {
          "en": "green",
          "es": "verde"
        },
        "no": "grønn",
        "sentence": "Etter regnet ble gresset så utrolig grønt at det nesten lyste opp hagen.",
        "en": "After the rain, the grass became so incredibly green that it almost lit up the garden.",
        "es": "Después de la lluvia la hierba se puso tan verde que casi iluminaba el jardín."
      },
      {
        "word": {
          "en": "orange",
          "es": "naranja"
        },
        "no": "oransje",
        "sentence": "Høstens blader hadde en nydelig oransje farge som reflekterte sollyset.",
        "en": "The autumn leaves had a beautiful orange color that reflected the sunlight.",
        "es": "Las hojas de otoño tenían un precioso color naranja que reflejaba la luz del sol."
      },
      {
        "word": {
          "en": "purple",
          "es": "morado"
        },
        "no": "lilla",
        "sentence": "Hun dekorerte hele rommet med lilla blomster for å skape en beroligende atmosfære.",
        "en": "She decorated the entire room with purple flowers to create a soothing atmosphere.",
        "es": "Decoró toda la habitación con flores moradas para crear un ambiente relajante."
      },
      {
        "word": {
          "en": "red",
          "es": "rojo"
        },
        "no": "rød",
        "sentence": "Den røde bilen kjørte altfor fort forbi oss på motorveien i går kveld.",
        "en": "The red car drove far too fast past us on the highway last night.",
        "es": "Anoche el coche rojo nos adelantó por la autopista demasiado rápido."
      },
      {
        "word": {
          "en": "white",
          "es": "blanco"
        },
        "no": "hvit",
        "sentence": "Fjellene var dekket av en hvit kappe av nysnø som glitret i solen.",
        "en": "The mountains were covered in a white blanket of fresh snow that sparkled in the sun.",
        "es": "Las montañas estaban cubiertas por un manto blanco de nieve recién caída que brillaba al sol."
      },
      {
        "word": {
          "en": "yellow",
          "es": "amarillo"
        },
        "no": "gul",
        "sentence": "Han ga henne en gul rose som et symbol på deres lange og sterke vennskap.",
        "en": "He gave her a yellow rose as a symbol of their long and strong friendship.",
        "es": "Le regaló una rosa amarilla como símbolo de su larga y sólida amistad."
      },
      {
        "word": {
          "en": "big",
          "es": "grande"
        },
        "no": "stor",
        "sentence": "Selv om huset var veldig stort, føltes det overraskende koselig og varmt.",
        "en": "Even though the house was very big, it felt surprisingly cozy and warm.",
        "es": "Aunque la casa era muy grande, resultaba sorprendentemente acogedora y cálida."
      },
      {
        "word": {
          "en": "deep",
          "es": "profundo"
        },
        "no": "dyp",
        "sentence": "De dykket ned i den dype innsjøen for å utforske det gamle skipsvraket.",
        "en": "They dived into the deep lake to explore the old shipwreck.",
        "es": "Se sumergieron en el lago profundo para explorar el viejo naufragio."
      },
      {
        "word": {
          "en": "long",
          "es": "largo"
        },
        "no": "lang",
        "sentence": "Det var en lang og slitsom reise, men utsikten på slutten gjorde det verdt det.",
        "en": "It was a long and exhausting journey, but the view at the end made it worth it.",
        "es": "Fue un viaje largo y agotador, pero las vistas del final merecieron la pena."
      },
      {
        "word": {
          "en": "narrow",
          "es": "estrecho"
        },
        "no": "smal",
        "sentence": "Bilen hadde problemer med å kjøre gjennom den smale gaten i den gamle landsbyen.",
        "en": "The car had trouble driving through the narrow street in the old village.",
        "es": "El coche tuvo problemas para pasar por la calle estrecha del viejo pueblo."
      },
      {
        "word": {
          "en": "short",
          "es": "corto"
        },
        "no": "kort",
        "sentence": "Siden han hadde dårlig tid, ga han bare en kort forklaring før han dro.",
        "en": "Since he was short on time, he only gave a short explanation before he left.",
        "es": "Como iba con prisa, solo dio una explicación corta antes de irse."
      }
    ]
  },
  {
    "id": "nouns",
    "title": {
      "en": "Nouns in Context",
      "es": "Sustantivos en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "mother",
          "es": "madre"
        },
        "no": "mor",
        "sentence": "Min mor lærte meg å alltid være ærlig, uansett hvor vanskelig situasjonen er.",
        "en": "My mother taught me to always be honest, no matter how difficult the situation is.",
        "es": "Mi madre me enseñó a ser siempre sincero, por difícil que sea la situación."
      },
      {
        "word": {
          "en": "father",
          "es": "padre"
        },
        "no": "far",
        "sentence": "Etter at min far gikk av med pensjon, begynte han å bygge båter i hagen.",
        "en": "After my father retired, he started building boats in the garden.",
        "es": "Cuando mi padre se jubiló, empezó a construir barcos en el jardín."
      },
      {
        "word": {
          "en": "brother",
          "es": "hermano"
        },
        "no": "bror",
        "sentence": "Selv om min bror bor i et annet land, snakker vi sammen på telefonen hver søndag.",
        "en": "Even though my brother lives in another country, we talk on the phone every Sunday.",
        "es": "Aunque mi hermano vive en otro país, hablamos por teléfono todos los domingos."
      },
      {
        "word": {
          "en": "sister",
          "es": "hermana"
        },
        "no": "søster",
        "sentence": "Min eldre søster studerer medisin fordi hun alltid har ønsket å hjelpe syke mennesker.",
        "en": "My older sister is studying medicine because she has always wanted to help sick people.",
        "es": "Mi hermana mayor estudia Medicina porque siempre ha querido ayudar a los enfermos."
      },
      {
        "word": {
          "en": "son",
          "es": "hijo"
        },
        "no": "sønn",
        "sentence": "Når vår sønn fyller atten år, skal vi arrangere en stor fest for hele familien.",
        "en": "When our son turns eighteen, we will organize a big party for the whole family.",
        "es": "Cuando nuestro hijo cumpla dieciocho años, organizaremos una gran fiesta para toda la familia."
      },
      {
        "word": {
          "en": "daughter",
          "es": "hija"
        },
        "no": "datter",
        "sentence": "Deres datter er en utrolig talentfull musiker som allerede har spilt i flere kjente orkestre.",
        "en": "Their daughter is an incredibly talented musician who has already played in several famous orchestras.",
        "es": "Su hija es una música con un talento increíble que ya ha tocado en varias orquestas famosas."
      },
      {
        "word": {
          "en": "parents",
          "es": "padres"
        },
        "no": "foreldre",
        "sentence": "Mine foreldre feiret sin bryllupsdag ved å reise til den samme byen hvor de møttes.",
        "en": "My parents celebrated their wedding anniversary by traveling to the same city where they met.",
        "es": "Mis padres celebraron su aniversario de boda viajando a la ciudad donde se conocieron."
      },
      {
        "word": {
          "en": "city",
          "es": "ciudad"
        },
        "no": "by",
        "sentence": "Denne byen vokser så raskt at det bygges nye boligområder nesten hver eneste måned.",
        "en": "This city is growing so fast that new residential areas are being built almost every single month.",
        "es": "Esta ciudad crece tan deprisa que se construyen barrios nuevos casi todos los meses."
      },
      {
        "word": {
          "en": "house",
          "es": "casa"
        },
        "no": "hus",
        "sentence": "De kjøpte et gammelt hus på landet og brukte tre år på å totalrenovere det.",
        "en": "They bought an old house in the countryside and spent three years totally renovating it.",
        "es": "Compraron una casa vieja en el campo y pasaron tres años reformándola por completo."
      },
      {
        "word": {
          "en": "apartment",
          "es": "piso"
        },
        "no": "leilighet",
        "sentence": "Leiligheten var liten, men den hadde en fantastisk utsikt over hele havnen.",
        "en": "The apartment was small, but it had a fantastic view over the entire harbor.",
        "es": "El piso era pequeño, pero tenía unas vistas fantásticas de todo el puerto."
      }
    ]
  },
  {
    "id": "verbs",
    "title": {
      "en": "Verbs in Context",
      "es": "Verbos en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "to be",
          "es": "ser, estar"
        },
        "no": "å være",
        "sentence": "Det å være en god leder krever mye tålmodighet, empati og evnen til å ta vanskelige beslutninger.",
        "en": "To be a good leader requires a lot of patience, empathy, and the ability to make difficult decisions.",
        "es": "Ser un buen líder exige mucha paciencia, empatía y la capacidad de tomar decisiones difíciles."
      },
      {
        "word": {
          "en": "am, is, are",
          "es": "soy, es, son"
        },
        "no": "er",
        "sentence": "Norge er et vakkert land som tiltrekker seg tusenvis av turister hver eneste sommer.",
        "en": "Norway is a beautiful country that attracts thousands of tourists every single summer.",
        "es": "Noruega es un país precioso que atrae a miles de turistas cada verano."
      },
      {
        "word": {
          "en": "was, were",
          "es": "era, fue"
        },
        "no": "var",
        "sentence": "Været var mye dårligere enn forventet, så vi bestemte oss for å bli innendørs.",
        "en": "The weather was much worse than expected, so we decided to stay indoors.",
        "es": "El tiempo fue mucho peor de lo esperado, así que decidimos quedarnos dentro."
      },
      {
        "word": {
          "en": "have been",
          "es": "ha sido, ha estado"
        },
        "no": "har vært",
        "sentence": "De har vært gift i femti år og elsker fortsatt å tilbringe hver dag sammen.",
        "en": "They have been married for fifty years and still love spending every day together.",
        "es": "Llevan cincuenta años casados y todavía les encanta pasar cada día juntos."
      },
      {
        "word": {
          "en": "to have",
          "es": "tener"
        },
        "no": "å ha",
        "sentence": "Å ha en stor familie kan være kaotisk, men det gir også mye glede i hverdagen.",
        "en": "To have a large family can be chaotic, but it also brings a lot of joy in everyday life.",
        "es": "Tener una familia grande puede ser caótico, pero también da mucha alegría en el día a día."
      },
      {
        "word": {
          "en": "have, has",
          "es": "tengo, tiene"
        },
        "no": "har",
        "sentence": "Selskapet har nylig lansert en ny teknologi som vil revolusjonere hele industrien.",
        "en": "The company has recently launched a new technology that will revolutionize the entire industry.",
        "es": "La empresa ha lanzado hace poco una tecnología nueva que revolucionará todo el sector."
      },
      {
        "word": {
          "en": "had",
          "es": "tenía, tuvo"
        },
        "no": "hadde",
        "sentence": "Hvis han hadde visst sannheten, ville han aldri ha akseptert det urettferdige tilbudet.",
        "en": "If he had known the truth, he would never have accepted the unfair offer.",
        "es": "Si hubiera sabido la verdad, nunca habría aceptado una oferta tan injusta."
      },
      {
        "word": {
          "en": "to do",
          "es": "hacer"
        },
        "no": "å gjøre",
        "sentence": "Det er viktig å gjøre leksearbeidet sitt grundig hvis man ønsker å oppnå gode karakterer.",
        "en": "It is important to do one's homework thoroughly if one wants to achieve good grades.",
        "es": "Es importante hacer los deberes a conciencia si se quieren sacar buenas notas."
      },
      {
        "word": {
          "en": "do, does",
          "es": "hago, hace"
        },
        "no": "gjør",
        "sentence": "Det han gjør i sin fritid er helt hans egen sak, så lenge det ikke skader andre.",
        "en": "What he does in his free time is entirely his own business, as long as it doesn't harm others.",
        "es": "Lo que hace en su tiempo libre es asunto suyo, siempre que no perjudique a nadie."
      },
      {
        "word": {
          "en": "did",
          "es": "hizo"
        },
        "no": "gjorde",
        "sentence": "Forandringene de gjorde i fjor, har allerede ført til en betydelig økning i fortjenesten.",
        "en": "The changes they did last year have already led to a significant increase in profit.",
        "es": "Los cambios que hicieron el año pasado ya han traído un aumento notable de los beneficios."
      }
    ]
  },
  {
    "id": "adverbs",
    "title": {
      "en": "Adverbs in Context",
      "es": "Adverbios en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "now",
          "es": "ahora"
        },
        "no": "nå",
        "sentence": "Nå som prosjektet er ferdig, kan vi endelig fokusere på å planlegge vår neste store ferie.",
        "en": "Now that the project is finished, we can finally focus on planning our next big vacation.",
        "es": "Ahora que el proyecto está terminado, por fin podemos centrarnos en planear nuestras próximas grandes vacaciones."
      },
      {
        "word": {
          "en": "yesterday",
          "es": "ayer"
        },
        "no": "i går",
        "sentence": "Brevpakken som jeg bestilte for to uker siden, ankom endelig i går morges.",
        "en": "The package that I ordered two weeks ago finally arrived yesterday morning.",
        "es": "El paquete que pedí hace dos semanas llegó por fin ayer por la mañana."
      },
      {
        "word": {
          "en": "today",
          "es": "hoy"
        },
        "no": "i dag",
        "sentence": "På grunn av den pågående streiken, er mange av togavgangene innstilt i dag.",
        "en": "Due to the ongoing strike, many of the train departures are canceled today.",
        "es": "Por la huelga en curso, hoy se han cancelado muchas salidas de trenes."
      },
      {
        "word": {
          "en": "tonight",
          "es": "esta noche"
        },
        "no": "i kveld",
        "sentence": "Vi skal feire hennes forfremmelse med en stor og luksuriøs middag i kveld.",
        "en": "We are going to celebrate her promotion with a large and luxurious dinner tonight.",
        "es": "Esta noche vamos a celebrar su ascenso con una cena grande y lujosa."
      },
      {
        "word": {
          "en": "tomorrow",
          "es": "mañana"
        },
        "no": "i morgen",
        "sentence": "Hvis været tillater det, planlegger vi å ta båten ut på fjorden i morgen.",
        "en": "If the weather permits it, we plan to take the boat out on the fjord tomorrow.",
        "es": "Si el tiempo lo permite, mañana pensamos sacar el barco al fiordo."
      },
      {
        "word": {
          "en": "soon",
          "es": "pronto"
        },
        "no": "snart",
        "sentence": "Medisinen vil snart begynne å virke, og da vil smertene dine forsvinne helt.",
        "en": "The medicine will soon start working, and then your pain will completely disappear.",
        "es": "El medicamento empezará a hacer efecto pronto y entonces el dolor desaparecerá del todo."
      },
      {
        "word": {
          "en": "already",
          "es": "ya"
        },
        "no": "allerede",
        "sentence": "Når brannvesenet ankom stedet, hadde flammene allerede ødelagt hele den gamle trebygningen.",
        "en": "When the fire department arrived at the scene, the flames had already destroyed the entire old wooden building.",
        "es": "Cuando llegaron los bomberos, las llamas ya habían destruido todo el viejo edificio de madera."
      },
      {
        "word": {
          "en": "here",
          "es": "aquí"
        },
        "no": "her",
        "sentence": "Etter å ha bodd i utlandet i mange år, er det fantastisk å endelig være tilbake her.",
        "en": "After living abroad for many years, it is fantastic to finally be back here.",
        "es": "Después de vivir muchos años fuera, es fantástico estar por fin de vuelta aquí."
      }
    ]
  },
  {
    "id": "prepositions",
    "title": {
      "en": "Prepositions in Context",
      "es": "Preposiciones en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "in",
          "es": "en"
        },
        "no": "i",
        "sentence": "Dokumentene du leter etter, ligger innelåst i den øverste skuffen i direktørens skrivebord.",
        "en": "The documents you are looking for are locked in the top drawer of the director's desk.",
        "es": "Los documentos que buscas están guardados bajo llave en el cajón de arriba de la mesa del director."
      },
      {
        "word": {
          "en": "on",
          "es": "sobre, en"
        },
        "no": "på",
        "sentence": "Det har blitt vedtatt at vi skal bygge en stor vindmøllepark på toppen av det vindfulle fjellet.",
        "en": "It has been decided that we will build a large wind farm on top of the windy mountain.",
        "es": "Se ha decidido construir un gran parque eólico en la cima de la montaña ventosa."
      },
      {
        "word": {
          "en": "at",
          "es": "en, junto a"
        },
        "no": "ved",
        "sentence": "Møtet vil finne sted ved universitetet, i den nye bygningen som nylig ble donert av alumner.",
        "en": "The meeting will take place at the university, in the new building that was recently donated by alumni.",
        "es": "La reunión será en la universidad, en el edificio nuevo que donaron hace poco los antiguos alumnos."
      },
      {
        "word": {
          "en": "to",
          "es": "a, hacia"
        },
        "no": "til",
        "sentence": "Statsministeren skal reise til Brussel neste uke for å forhandle om en ny og viktig handelsavtale.",
        "en": "The Prime minister will travel to Brussels next week to negotiate a new and important trade agreement.",
        "es": "El primer ministro viajará a Bruselas la semana que viene para negociar un nuevo e importante acuerdo comercial."
      },
      {
        "word": {
          "en": "from",
          "es": "de, desde"
        },
        "no": "fra",
        "sentence": "Mange av de viktigste innovasjonene i moderne medisin stammer fra flere tiår med dedikert forskning.",
        "en": "Many of the most important innovations in modern medicine stem from decades of dedicated research.",
        "es": "Muchas de las innovaciones más importantes de la medicina moderna vienen de décadas de investigación."
      },
      {
        "word": {
          "en": "with",
          "es": "con"
        },
        "no": "med",
        "sentence": "Regjeringen planlegger å møte den økonomiske krisen med en rekke nye, strenge finansielle tiltak.",
        "en": "The government plans to meet the economic crisis with a series of new, strict financial measures.",
        "es": "El Gobierno quiere afrontar la crisis económica con una serie de medidas financieras nuevas y estrictas."
      },
      {
        "word": {
          "en": "without",
          "es": "sin"
        },
        "no": "uten",
        "sentence": "Det er nesten umulig å overleve i denne krevende bransjen uten et solid nettverk av kontakter.",
        "en": "It is almost impossible to survive in this demanding industry without a solid network of contacts.",
        "es": "Es casi imposible sobrevivir en un sector tan exigente sin una buena red de contactos."
      },
      {
        "word": {
          "en": "about",
          "es": "sobre, acerca de"
        },
        "no": "om",
        "sentence": "Dokumentaren handler om hvordan klimaendringene påvirker dyrelivet i de mest sårbare arktiske områdene.",
        "en": "The documentary is about how climate change affects wildlife in the most vulnerable arctic areas.",
        "es": "El documental trata de cómo el cambio climático afecta a la fauna de las zonas árticas más vulnerables."
      }
    ]
  },
  {
    "id": "general-vocab",
    "title": {
      "en": "General Vocabulary in Context",
      "es": "Vocabulario general en contexto"
    },
    "entries": [
      {
        "word": {
          "en": "head",
          "es": "cabeza"
        },
        "no": "hode",
        "sentence": "Etter den alvorlige bilulykken hadde han konstant vondt i hodet og måtte hvile i flere uker.",
        "en": "After the serious car accident, he had a constant headache and had to rest for several weeks.",
        "es": "Después del grave accidente de coche tenía un dolor de cabeza constante y tuvo que descansar varias semanas."
      },
      {
        "word": {
          "en": "eye",
          "es": "ojo"
        },
        "no": "øye",
        "sentence": "Det menneskelige øyet er et fascinerende organ som kan oppfatte millioner av forskjellige fargenyanser.",
        "en": "The human eye is a fascinating organ that can perceive millions of different color shades.",
        "es": "El ojo humano es un órgano fascinante capaz de distinguir millones de tonos de color distintos."
      },
      {
        "word": {
          "en": "ear",
          "es": "oído, oreja"
        },
        "no": "øre",
        "sentence": "Legen sjekket pasientens venstre øre fordi han klaget over en vedvarende smerte etter flyturen.",
        "en": "The doctor checked the patient's left ear because he complained of a persistent pain after the flight.",
        "es": "El médico le revisó al paciente el oído izquierdo porque se quejaba de un dolor persistente después del vuelo."
      },
      {
        "word": {
          "en": "nose",
          "es": "nariz"
        },
        "no": "nese",
        "sentence": "Hunden har en så følsom nese at den kan lukte farlige stoffer skjult dypt nede i jorden.",
        "en": "The dog has such a sensitive nose that it can smell dangerous substances hidden deep down in the ground.",
        "es": "El perro tiene una nariz tan sensible que puede oler sustancias peligrosas escondidas bajo tierra."
      },
      {
        "word": {
          "en": "mouth",
          "es": "boca"
        },
        "no": "munn",
        "sentence": "Når du er hos tannlegen, må du holde munnen åpen over lengre tid mens de arbeider.",
        "en": "When you are at the dentist, you have to keep your mouth open for a long time while they work.",
        "es": "En el dentista tienes que tener la boca abierta mucho rato mientras trabajan."
      },
      {
        "word": {
          "en": "hand",
          "es": "mano"
        },
        "no": "hånd",
        "sentence": "Kirurgen må ha en ekstremt stødig hånd for å kunne utføre den delikate og livreddende operasjonen.",
        "en": "The surgeon must have an extremely steady hand to be able to perform the delicate and life-saving operation.",
        "es": "El cirujano necesita una mano extremadamente firme para hacer una operación tan delicada y vital."
      },
      {
        "word": {
          "en": "foot",
          "es": "pie"
        },
        "no": "fot",
        "sentence": "Fjellklatreren skadet sin høyre fot alvorlig og måtte reddes ned fra fjellet av et helikopter.",
        "en": "The mountain climber seriously injured his right foot and had to be rescued down from the mountain by a helicopter.",
        "es": "El escalador se hizo una lesión grave en el pie derecho y tuvo que ser rescatado de la montaña en helicóptero."
      },
      {
        "word": {
          "en": "dog",
          "es": "perro"
        },
        "no": "hund",
        "sentence": "Deres veltrente hund fungerer som en utmerket terapihund for pasienter som lider av alvorlig angst.",
        "en": "Their well-trained dog functions as an excellent therapy dog for patients suffering from severe anxiety.",
        "es": "Su perro, muy bien adiestrado, es un perro de terapia excelente para pacientes con ansiedad grave."
      },
      {
        "word": {
          "en": "cat",
          "es": "gato"
        },
        "no": "katt",
        "sentence": "Til tross for sitt uavhengige natur, liker katten å sove i sengen sammen med eierne sine om vinteren.",
        "en": "Despite its independent nature, the cat likes to sleep in the bed together with its owners in the winter.",
        "es": "A pesar de su carácter independiente, al gato le gusta dormir en la cama con sus dueños en invierno."
      },
      {
        "word": {
          "en": "bird",
          "es": "pájaro"
        },
        "no": "fugl",
        "sentence": "Den sjeldne, tropiske fuglen fløy høyt over tretoppene mens ornitologene observerte den med stor interesse.",
        "en": "The rare, tropical bird flew high above the treetops while the ornithologists observed it with great interest.",
        "es": "El pájaro tropical, poco común, voló muy alto sobre las copas de los árboles mientras los ornitólogos lo observaban con mucho interés."
      }
    ]
  }
];
