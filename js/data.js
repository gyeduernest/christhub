/* ============================================================
   ChristHub — Data Layer (data.js)
   All static/seed data for the demo application
   ============================================================ */

const CH_DATA = {

  /* ── DEMO USERS ── */
  users: [
    { id: 1, name: 'Pastor Admin',  email: 'admin@christhub.org',  password: 'admin123',  role: 'admin',  avatar: 'PA', dept: 'Leadership' },
    { id: 2, name: 'Abena Mensah',  email: 'abena@christhub.org',  password: 'member123', role: 'member', avatar: 'AM', dept: 'Choir' },
    { id: 3, name: 'Kofi Asante',   email: 'kofi@christhub.org',   password: 'member123', role: 'member', avatar: 'KA', dept: 'Ushers' },
  ],

  /* ── MEMBERS ── */
  members: [
    { id: 1,  name: 'Abena Mensah',   phone: '0244 123 456', dept: 'Choir',            joined: 'Jan 2024', status: 'active'   },
    { id: 2,  name: 'Kofi Asante',    phone: '0277 456 789', dept: 'Ushers',           joined: 'Mar 2023', status: 'active'   },
    { id: 3,  name: 'Ama Owusu',      phone: '0200 789 012', dept: 'Youth',            joined: 'Feb 2025', status: 'visitor'  },
    { id: 4,  name: 'Yaw Boateng',    phone: '0244 345 678', dept: "Men's Fellowship", joined: 'Jun 2022', status: 'active'   },
    { id: 5,  name: 'Efua Darko',     phone: '0266 901 234', dept: "Women's Fell.",    joined: 'Nov 2021', status: 'active'   },
    { id: 6,  name: 'Kwame Adomako',  phone: '0244 567 890', dept: 'Media',            joined: 'Aug 2023', status: 'active'   },
    { id: 7,  name: 'Akosua Boadi',   phone: '0277 000 111', dept: 'Choir',            joined: 'Mar 2025', status: 'visitor'  },
    { id: 8,  name: 'Emmanuel Tetteh',phone: '0244 222 333', dept: 'Youth',            joined: 'Dec 2023', status: 'active'   },
    { id: 9,  name: 'Adwoa Asare',    phone: '0200 444 555', dept: "Women's Fell.",    joined: 'Apr 2022', status: 'inactive' },
    { id: 10, name: 'Nana Mensah',    phone: '0277 666 777', dept: 'Media',            joined: 'Jul 2024', status: 'active'   },
  ],

  /* ── TRANSACTIONS ── */
  transactions: [
    { member: 'Abena Mensah',   date: 'Mar 16', type: 'Tithe',        amount: 'GHS 450', method: 'MTN MoMo',      status: 'paid'    },
    { member: 'Kofi Asante',    date: 'Mar 16', type: 'Offering',     amount: 'GHS 80',  method: 'Cash',          status: 'paid'    },
    { member: 'Ama Owusu',      date: 'Mar 16', type: 'Building Fund',amount: 'GHS 200', method: 'Vodafone Cash', status: 'paid'    },
    { member: 'Yaw Boateng',    date: 'Mar 16', type: 'Tithe',        amount: 'GHS 600', method: 'Bank Transfer', status: 'paid'    },
    { member: 'Efua Darko',     date: 'Mar 14', type: 'Missions',     amount: 'GHS 150', method: 'MTN MoMo',      status: 'pending' },
    { member: 'Emmanuel Tetteh',date: 'Mar 14', type: 'Offering',     amount: 'GHS 60',  method: 'Cash',          status: 'paid'    },
  ],

  /* ── BIBLE ── */
  biblePassages: {
    'Genesis':     { 1: ['In the beginning God created the heaven and the earth.','And the earth was without form, and void; and darkness was upon the face of the deep. And the Spirit of God moved upon the face of the waters.','And God said, Let there be light: and there was light.','And God saw the light, that it was good: and God divided the light from the darkness.','And God called the light Day, and the darkness he called Night. And the evening and the morning were the first day.','And God said, Let there be a firmament in the midst of the waters, and let it divide the waters from the waters.','And God made the firmament, and divided the waters which were under the firmament from the waters which were above the firmament: and it was so.'] },
    'Psalms':      { 23: ['The LORD is my shepherd; I shall not want.','He maketh me to lie down in green pastures: he leadeth me beside the still waters.','He restoreth my soul: he leadeth me in the paths of righteousness for his name\'s sake.','Yea, though I walk through the valley of the shadow of death, I will fear no evil: for thou art with me; thy rod and thy staff they comfort me.','Thou preparest a table before me in the presence of mine enemies: thou anointest my head with oil; my cup runneth over.','Surely goodness and mercy shall follow me all the days of my life: and I will dwell in the house of the LORD for ever.'] },
    'Proverbs':    { 1: ['The proverbs of Solomon the son of David, king of Israel;','To know wisdom and instruction; to perceive the words of understanding;','To receive the instruction of wisdom, justice, and judgment, and equity;','To give subtilty to the simple, to the young man knowledge and discretion.','A wise man will hear, and will increase learning; and a man of understanding shall attain unto wise counsels.','The fear of the LORD is the beginning of knowledge: but fools despise wisdom and instruction.'] },
    'Isaiah':      { 40: ['Comfort ye, comfort ye my people, saith your God.','Speak ye comfortably to Jerusalem, and cry unto her, that her warfare is accomplished, that her iniquity is pardoned.','The voice of him that crieth in the wilderness, Prepare ye the way of the LORD, make straight in the desert a highway for our God.','Every valley shall be exalted, and every mountain and hill shall be made low: and the crooked shall be made straight, and the rough places plain.','And the glory of the LORD shall be revealed, and all flesh shall see it together: for the mouth of the LORD hath spoken it.','But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.'] },
    'Matthew':     { 5: ['And seeing the multitudes, he went up into a mountain: and when he was set, his disciples came unto him.','And he opened his mouth, and taught them, saying,','Blessed are the poor in spirit: for theirs is the kingdom of heaven.','Blessed are they that mourn: for they shall be comforted.','Blessed are the meek: for they shall inherit the earth.','Blessed are they which do hunger and thirst after righteousness: for they shall be filled.','Blessed are the merciful: for they shall obtain mercy.','Blessed are the pure in heart: for they shall see God.','Blessed are the peacemakers: for they shall be called the children of God.'] },
    'John':        { 3: ['There was a man of the Pharisees, named Nicodemus, a ruler of the Jews:','The same came to Jesus by night, and said unto him, Rabbi, we know that thou art a teacher come from God.','Jesus answered and said unto him, Verily, verily, I say unto thee, Except a man be born again, he cannot see the kingdom of God.','For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.','For God sent not his Son into the world to condemn the world; but that the world through him might be saved.','He that believeth on him is not condemned: but he that believeth not is condemned already.'] },
    'Romans':      { 8: ['There is therefore now no condemnation to them which are in Christ Jesus, who walk not after the flesh, but after the Spirit.','For the law of the Spirit of life in Christ Jesus hath made me free from the law of sin and death.','For they that are after the flesh do mind the things of the flesh; but they that are after the Spirit the things of the Spirit.','For to be carnally minded is death; but to be spiritually minded is life and peace.','And if Christ be in you, the body is dead because of sin; but the Spirit is life because of righteousness.','And we know that all things work together for good to them that love God, to them who are the called according to his purpose.'] },
    '1 Corinthians':{ 13: ['Though I speak with the tongues of men and of angels, and have not charity, I am become as sounding brass, or a tinkling cymbal.','And though I have the gift of prophecy, and understand all mysteries, and all knowledge; and though I have all faith, so that I could remove mountains, and have not charity, I am nothing.','Charity suffereth long, and is kind; charity envieth not; charity vaunteth not itself, is not puffed up.','Doth not behave itself unseemly, seeketh not her own, is not easily provoked, thinketh no evil.','And now abideth faith, hope, charity, these three; but the greatest of these is charity.'] },
    'Philippians': { 4: ['Therefore, my brethren dearly beloved and longed for, my joy and crown, so stand fast in the Lord.','Rejoice in the Lord always: and again I say, Rejoice.','Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.','And the peace of God, which passeth all understanding, shall keep your hearts and minds through Christ Jesus.','Finally, brethren, whatsoever things are true, whatsoever things are honest, whatsoever things are just, whatsoever things are pure, whatsoever things are lovely, whatsoever things are of good report; think on these things.','I can do all things through Christ which strengtheneth me.'] },
    'Hebrews':     { 11: ['Now faith is the substance of things hoped for, the evidence of things not seen.','For by it the elders obtained a good report.','Through faith we understand that the worlds were framed by the word of God.','By faith Abel offered unto God a more excellent sacrifice than Cain, by which he obtained witness that he was righteous.','By faith Enoch was translated that he should not see death; and was not found, because God had translated him.','But without faith it is impossible to please him: for he that cometh to God must believe that he is, and that he is a rewarder of them that diligently seek him.'] },
    'Revelation':  { 1: ['The Revelation of Jesus Christ, which God gave unto him, to shew unto his servants things which must shortly come to pass.','I am Alpha and Omega, the beginning and the ending, saith the Lord, which is, and which was, and which is to come, the Almighty.','I John, who also am your brother, and companion in tribulation, and in the kingdom and patience of Jesus Christ, was in the isle that is called Patmos.','And I turned to see the voice that spake with me. And being turned, I saw seven golden candlesticks.','And his head and his hairs were white like wool, as white as snow; and his eyes were as a flame of fire.'] },
  },

  /* ── HYMNS ── */
  hymns: [
    { num: 1, title: 'Amazing Grace',             cat: 'worship',   lyrics: { v1: 'Amazing grace! How sweet the sound\nThat saved a wretch like me!\nI once was lost, but now am found;\nWas blind, but now I see.', v2: '\'Twas grace that taught my heart to fear,\nAnd grace my fears relieved;\nHow precious did that grace appear\nThe hour I first believed.', chorus: 'My chains are gone, I\'ve been set free,\nMy God, my Savior has ransomed me.' } },
    { num: 2, title: 'How Great Thou Art',         cat: 'worship',   lyrics: { v1: 'O Lord my God! When I in awesome wonder\nConsider all the worlds Thy hands have made,\nI see the stars, I hear the rolling thunder,\nThy power throughout the universe displayed.', chorus: 'Then sings my soul, my Savior God, to Thee:\nHow great Thou art, how great Thou art!\nThen sings my soul, my Savior God, to Thee:\nHow great Thou art, how great Thou art!' } },
    { num: 3, title: 'To God Be the Glory',        cat: 'praise',    lyrics: { v1: 'To God be the glory, great things He hath taught us,\nGreat things He hath taught us, great wonders bestowed;\nAnd perfect redemption, the purchase of blood,\nTo every believer the promise of God.', chorus: 'Praise the Lord, praise the Lord,\nLet the earth hear His voice!\nPraise the Lord, praise the Lord,\nLet the people rejoice!' } },
    { num: 4, title: 'Blessed Assurance',          cat: 'worship',   lyrics: { v1: 'Blessed assurance, Jesus is mine!\nO what a foretaste of glory divine!\nHeir of salvation, purchase of God,\nBorn of His Spirit, washed in His blood.', chorus: 'This is my story, this is my song,\nPraising my Savior all the day long;\nThis is my story, this is my song,\nPraising my Savior all the day long.' } },
    { num: 5, title: 'When We All Get to Heaven',  cat: 'praise',    lyrics: { v1: 'Sing the wondrous love of Jesus,\nSing His mercy and His grace;\nIn the mansions bright and blessed\nHe\'ll prepare for us a place.', chorus: 'When we all get to Heaven,\nWhat a day of rejoicing that will be!\nWhen we all see Jesus,\nWe\'ll sing and shout the victory!' } },
    { num: 6, title: 'Bread of the World',         cat: 'communion', lyrics: { v1: 'Bread of the world, in mercy broken,\nWine of the soul, in mercy shed,\nBy whom the words of life were spoken,\nAnd in whose death our sins are dead.', v2: 'Look on the heart by sorrow broken,\nLook on the tears by sinners shed;\nAnd be Thy feast to us the token\nThat by Thy grace our souls are fed.' } },
    { num: 7, title: 'Abide with Me',              cat: 'closing',   lyrics: { v1: 'Abide with me; fast falls the eventide;\nThe darkness deepens; Lord, with me abide!\nWhen other helpers fail and comforts flee,\nHelp of the helpless, O abide with me.', v2: 'Swift to its close ebbs out life\'s little day;\nEarth\'s joys grow dim, its glories pass away;\nChange and decay in all around I see;\nO Thou who changest not, abide with me.' } },
    { num: 8, title: 'Great Is Thy Faithfulness',  cat: 'worship',   lyrics: { v1: 'Great is Thy faithfulness, O God my Father,\nThere is no shadow of turning with Thee;\nThou changest not, Thy compassions, they fail not\nAs Thou hast been Thou forever wilt be.', chorus: 'Great is Thy faithfulness!\nGreat is Thy faithfulness!\nMorning by morning new mercies I see;\nAll I have needed Thy hand hath provided—\nGreat is Thy faithfulness, Lord, unto me!' } },
    { num: 9, title: 'Holy, Holy, Holy',            cat: 'worship',   lyrics: { v1: 'Holy, holy, holy! Lord God Almighty!\nEarly in the morning our song shall rise to Thee;\nHoly, holy, holy! Merciful and mighty!\nGod in three Persons, blessed Trinity!', v2: 'Holy, holy, holy! Though the darkness hide Thee,\nThough the eye of sinful man Thy glory may not see;\nOnly Thou art holy; there is none beside Thee\nPerfect in power, in love and purity.' } },
    { num: 10, title: 'In Christ Alone',            cat: 'praise',    lyrics: { v1: 'In Christ alone my hope is found;\nHe is my light, my strength, my song;\nThis cornerstone, this solid ground,\nFirm through the fiercest drought and storm.', v2: 'No guilt in life, no fear in death—\nThis is the power of Christ in me;\nFrom life\'s first cry to final breath,\nJesus commands my destiny.' } },
  ],

  /* ── CREEDS ── */
  creeds: {
    apostles: {
      title: "Apostles' Creed",
      subtitle: "The oldest summary of apostolic faith, 2nd century",
      text: `I believe in <strong>God, the Father Almighty</strong>, Creator of heaven and earth.<br><br>I believe in <strong>Jesus Christ, His only Son, our Lord</strong>, who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died and was buried; He descended to the dead.<br><br>On the third day He rose again; He ascended into heaven, He is seated at the right hand of the Father, and He will come to judge the living and the dead.<br><br>I believe in the <strong>Holy Spirit</strong>, the holy catholic Church, the communion of saints, the forgiveness of sins, the resurrection of the body, and the life everlasting.<br><br><strong>Amen.</strong>`
    },
    nicene: {
      title: "Nicene Creed",
      subtitle: "Council of Nicaea, 325 AD — Affirming the full divinity of Christ",
      text: `We believe in <strong>one God, the Father Almighty</strong>, maker of heaven and earth, of all things visible and invisible.<br><br>We believe in <strong>one Lord, Jesus Christ</strong>, the Only-begotten Son of God, born of the Father before all ages. God from God, Light from Light, true God from true God, begotten not made, consubstantial with the Father; through Him all things were made.<br><br>For us men and for our salvation He came down from heaven, and by the Holy Spirit was incarnate of the Virgin Mary, and became man. For our sake He was crucified under Pontius Pilate; He suffered death and was buried, and rose again on the third day.<br><br>We believe in the <strong>Holy Spirit</strong>, the Lord, the giver of life, who proceeds from the Father and the Son.<br><br>We believe in one, holy, catholic, and apostolic Church. We confess one baptism for the forgiveness of sins and we look forward to the resurrection of the dead and the life of the world to come.<br><br><strong>Amen.</strong>`
    },
    lords: {
      title: "The Lord's Prayer",
      subtitle: "Matthew 6:9–13 — As taught by Jesus Christ",
      text: `<strong>Our Father</strong> which art in heaven,<br>Hallowed be Thy name.<br><br><strong>Thy kingdom come.</strong><br>Thy will be done in earth, as it is in heaven.<br><br>Give us this day our daily bread.<br><br>And forgive us our debts,<br>as we forgive our debtors.<br><br>And lead us not into temptation,<br>but deliver us from evil:<br><br>For Thine is the kingdom, and the power,<br>and the glory, forever.<br><br><strong>Amen.</strong>`
    },
    ten: {
      title: "The Ten Commandments",
      subtitle: "Exodus 20:1–17 — Given to Moses on Mount Sinai",
      text: `<strong>I.</strong> Thou shalt have no other gods before Me.<br><br><strong>II.</strong> Thou shalt not make unto thee any graven image.<br><br><strong>III.</strong> Thou shalt not take the name of the LORD thy God in vain.<br><br><strong>IV.</strong> Remember the sabbath day, to keep it holy.<br><br><strong>V.</strong> Honour thy father and thy mother.<br><br><strong>VI.</strong> Thou shalt not kill.<br><br><strong>VII.</strong> Thou shalt not commit adultery.<br><br><strong>VIII.</strong> Thou shalt not steal.<br><br><strong>IX.</strong> Thou shalt not bear false witness against thy neighbour.<br><br><strong>X.</strong> Thou shalt not covet thy neighbour's house, nor his wife, nor any thing that is thy neighbour's.`
    },
    westminster: {
      title: "Westminster Shorter Catechism",
      subtitle: "Q1 — The chief end of man",
      text: `<strong>Q: What is the chief end of man?</strong><br><br>A: Man's chief end is to <strong>glorify God</strong>, and to enjoy Him forever.<br><br><strong>Q: What rule hath God given to direct us how we may glorify and enjoy Him?</strong><br><br>A: The Word of God, which is contained in the Scriptures of the Old and New Testaments, is the only rule to direct us how we may glorify and enjoy Him.<br><br><strong>Q: What do the Scriptures principally teach?</strong><br><br>A: The Scriptures principally teach what man is to believe concerning God, and what duty God requires of man.`
    }
  }
};
