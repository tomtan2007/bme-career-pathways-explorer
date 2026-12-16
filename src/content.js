const GUIDE='https://docs.google.com/spreadsheets/d/1s6pkAon538csGOypWK0PcwY6HfHIPrtoYYKHkWzvNjQ';
const ADVISING='https://bme.umich.edu/academics/undergraduate/undergrad-academic-advising/';
const LEAD='https://www.engin.umich.edu/majors-programs/lead-through-engineering/';
const DATA_DATE='December 15, 2026';
const KEYS=['MD','BP','CM','RG','CD','EN','HC'];
const YEARS={first:'First year',soph:'Sophomore',upper:'Junior or senior'};
const BUCKETS={ee:{n:'Engineering Expertise',need:12},cd:{n:'Cross-Disciplinary',need:6},pip:{n:'Profession in Practice',need:3}};
const TRACKS={biocomp:'Biocomputation',biomech:'Biomechanics',imaging:'Imaging and Bioelectrics',biotech:'Biotechnology and Pharma',device:'Medical Device Development',neural:'Neural Engineering',prehealth:'Pre-Health',sysbio:'Systems Biology',tissue:'Tissue Engineering'};
const PRACTICES={purpose:'Purpose, people and impact',picture:'Big picture and real problem',direction:'Plans, decisions and direction',comm:'Communication and stakeholder learning',judgment:'Engineering judgment and risk',results:'Results, responsibility and reflection'};
const DENIED={'PHYSICS 360':'Cross-Disciplinary','MECHENG 235':'Cross-Disciplinary','PHYSICS 430':'Engineering Expertise','MATSCIE 330':'Cross-Disciplinary','STATS 250':'Cross-Disciplinary, from Spring/Summer 2026 on'};

const QS=[
 {t:'What first drew you to biomedical engineering?',s:'Why you chose BME',o:[
  ['I want to design physical things that fix medical problems.',{MD:3,EN:2,BP:1}],
  ['I want to understand how living systems work, down to cells and molecules.',{BP:3,RG:2,CM:1}],
  ['I want a strong science and engineering base for medical or health professional school.',{CM:4}],
  ['I want to work with health data, AI or models of biology.',{CD:4,RG:1}],
  ['I want to start something that changes how healthcare works.',{EN:4,HC:1}]]},
 {t:'Which senior design project would you join?',s:'Design project',o:[
  ['A needle attachment that prevents needlestick injuries. (A Michigan BME team, SafeSpike, won a 2025 NIH prize for one.)',{MD:4,CM:1}],
  ['An eye-drop applicator for people with limited hand strength.',{MD:3,CM:2}],
  ['A test for a dangerous pregnancy complication that works in a clinic without a full lab.',{CM:3,HC:2,CD:1}],
  ['A nanoparticle that carries a cancer drug to a tumor, with lab tests of how fast it releases.',{BP:4,RG:2}],
  ['Software that spots early disease in routine scans.',{CD:4,RG:1}]]},
 {t:'You have a free summer after sophomore year. What do you do with it?',s:'Free summer',c:'Pick the one you would look forward to on a Monday morning.',o:[
  ['Shadow clinicians and help with research at a hospital.',{CM:4,RG:1}],
  ['Join a BME faculty lab.',{RG:4,BP:2}],
  ['Intern in R&D at a medical device company.',{MD:5}],
  ['Take a technical role at a biotech or pharma company.',{BP:4,RG:1}],
  ['Work at a health-tech startup or on a healthcare consulting project.',{EN:3,HC:3}]]},
 {t:'Where would you like to be five years after graduating?',s:'Five years out',o:[
  ['In medical school or training for another clinical career.',{CM:5}],
  ['Finishing a PhD and publishing research.',{RG:5}],
  ['Leading product development at a device, pharma or biotech company.',{MD:3,BP:3}],
  ['Founding or working at a health-tech startup.',{EN:5}],
  ['Working in consulting, health policy or hospital administration.',{HC:5}]]},
 {t:'Which of these courses would you take first?',s:'First course pick',c:'Ignore prerequisites and scheduling for now.',o:[
  ['BIOMEDE 442, Introduction to Biomedical Imaging: how MRI, CT and ultrasound systems work.',{MD:4,EN:1}],
  ['BIOMEDE 474, Introduction to Tissue Engineering: growing and repairing tissue with cells and materials.',{BP:4,RG:2}],
  ['PHARMACOL 310, Pharmacology and Therapeutics: how drugs act on the body.',{CM:3,BP:1,RG:1}],
  ['BIOMEDE 487, AI in Biomedical Engineering: machine learning on biomedical data.',{CD:5}],
  ['ENTR 390.005, Introduction to Entrepreneurial Design: turning an idea into a venture.',{EN:4,HC:1}]]},
 {t:'Where would you want to spend your working day?',s:'Workplace',o:[
  ['In a hospital or clinic, with patients and care teams.',{CM:5}],
  ['In a research lab.',{RG:3,BP:2}],
  ['In company R&D, taking a product from bench to market.',{MD:4}],
  ['At a small startup where everyone does several jobs.',{EN:4}],
  ['With the people who run hospitals and set health policy.',{HC:4,CD:1}]]},
 {t:'What do you most want to be able to say when you graduate?',s:'At graduation',o:[
  ['“I have the science and clinical background to do well in health professional school.”',{CM:4}],
  ['“I know one technical area deeply and contributed to real research in it.”',{RG:4,BP:2}],
  ['“I can design, test and build engineering systems for clinical use.”',{MD:4}],
  ['“I can analyze complex health data and build models from it.”',{CD:4,RG:1}],
  ['“I can find a problem worth solving and build a team around it.”',{EN:3,HC:2}]]},
 {t:'Which problem would you want to be the one to solve?',s:'Problem to solve',o:[
  ['Getting a device through FDA clearance that clinicians are glad to use.',{MD:4,HC:1}],
  ['Understanding a disease well enough to engineer a targeted treatment.',{BP:4,RG:3}],
  ['Making the right call for a patient who trusts you.',{CM:5}],
  ['Writing the algorithm that makes sense of a huge biological dataset.',{CD:5,RG:1}],
  ['Taking a sketch to a product that millions of people use.',{EN:5}]]}
];

const PATHS={
MD:{n:'Medical devices',l:'Devices',tr:'device',
 d:'You build physical products that reach patients, and you work within what clinicians need and regulators require.',
 roles:['R&D engineer','Product development engineer','Clinical engineer','Process engineer','Quality or regulatory specialist'],
 tracks:['device','biomech','imaging'],
 lead:{purpose:'SafeSpike, a Michigan BME team, interviewed nurses, patients, home caregivers and hospital administrators for its needle-safety device. Ask who uses the thing, and who gets hurt when it fails.',direction:'A clinical need is vague until someone turns it into requirements, roles and deadlines. Practice doing that on a project team.',judgment:'Materials, failure modes and regulatory route are all tradeoffs. Be able to explain the ones you chose.'},
 steps:['Choose one kind of device, such as implants, imaging or wearables, and pick Engineering Expertise courses that relate to it.','Look for a device internship. It will not count as Profession in Practice, so plan a registered course for that.','Look at CHE 696 (Tech Innovation, Law and Regulation). The guide approves it for Engineering Expertise and for Cross-Disciplinary credit.'],
 s:['BIOMEDE 332','BIOMEDE 331','BIOMEDE 442','BIOMEDE 456','BIOMEDE 476','CHE 696 Tech Innovation, Law, & Regulation','MECHENG 350','MECHENG 452','IOE 333','IOE 436','ENTR 560','ENTR 408','ENTR 500','MECHENG 250','ENTR 390.005','BIOMEDE 490','MDP'],
 ex:['safer devices for people who give injections at home','designed and tested a spring mechanism through three prototypes','to test with users before polishing a design','work on product development at a device company']},
BP:{n:'Biotech and pharma',l:'Biotech',tr:'biotech',
 d:'You develop treatments, such as drug delivery systems, engineered cells or the processes that manufacture them.',
 roles:['Research scientist','Drug development engineer','Bioprocess engineer','Formulation scientist','Analytical scientist'],
 tracks:['biotech','tissue','sysbio'],
 lead:{picture:'Know why an experiment matters to the treatment it supports, and what an unexpected result would mean.',judgment:'You will make go or no-go calls on incomplete data. Say what evidence would change your mind.',results:'Many experiments fail. Record what you learned and adjust the plan.'},
 steps:['Use the Biotechnology and Pharma or Tissue Engineering track as a filter for your Engineering Expertise courses.','Email faculty whose papers interest you about joining their lab. Informal lab work will not count as Profession in Practice, but BIOMEDE 490 can with pre-approval.','Ask advising whether the roles you want expect a graduate degree, and how the SUGS program works.'],
 s:['BIOMEDE 321','BIOMEDE 474','BIOMEDE 504','BIOMEDE 331','BIOMEDE 410','CHE 517','CHEM 351','MCDB 310','PHARMACOL 310','BIOLOGY 207','BIOLOGY 272','MCDB 436','CHEM 245','MCDB 429','CHEM 352','CHEM 246','BIOLOGY 226','BIOMEDE 490'],
 ex:['getting drugs to tumors without harming healthy tissue','measured how fast hydrogels released a model drug','to question a clean result before I trust it','join a drug delivery team in industry']},
CM:{n:'Medicine and health professions',l:'Clinical',tr:'prehealth',
 d:'You want to care for patients directly, and you use BME to build the science and problem-solving behind that.',
 roles:['Physician (MD or DO)','Physician assistant','Physician-scientist (MD-PhD)','Physical therapist','Clinical research coordinator'],
 tracks:['prehealth','biomech'],
 lead:{purpose:'Patient care starts with who bears the risk and what a good outcome means to them.',comm:'You will explain hard things to worried people and work in large care teams. Look for chances to practice listening.',picture:'A symptom often has causes outside the exam room. Ask about the rest of the patient’s life.'},
 steps:['Meet with a pre-health advisor early to map prerequisites, the MCAT and application timing.','Check each prerequisite your target schools require against the Pre-Health track in the guide.','Plan clinical hours and Profession in Practice separately. Shadowing does not count toward the 3 credits.'],
 s:['BIOMEDE 332','BIOMEDE 331','BIOMEDE 474','BIOMEDE 410','BIOMEDE 504','BIOMEDE 321','CHEM 351','ANATOMY 403','MOVESCI 230','PUBHLTH 200','PHARMACOL 310','MCDB 436','PHYSIOL 404','BIOLOGY 226','CHEM 246','BIOMEDE 490'],
 ex:['helping people recover movement after injury','ran a physiology lab on how muscles fatigue','to explain technical results to people without a technical background','go to medical school']},
RG:{n:'Research and graduate study',l:'Research',tr:'',
 d:'You want to find things out and publish them. That usually means a PhD, and undergraduate research is how you test whether it suits you.',
 roles:['PhD researcher','Postdoctoral fellow','University faculty','Government lab scientist','Principal scientist in industry'],
 tracks:['sysbio','neural','tissue','biocomp','imaging'],
 lead:{picture:'Before you design an experiment, ask why its question is worth answering now.',judgment:'You will decide when a method is valid and when you have enough data. Write your reasoning down.',results:'Report the results that went against you, and say what you changed because of them.'},
 steps:['Join a lab as soon as you can. Write to faculty whose papers you have read, and say what interested you.','Register for BIOMEDE 490 with pre-approval, or ask advising whether your UROP project can count as Profession in Practice.','Ask advising about the SUGS program if you are considering a master’s or PhD at Michigan.'],
 s:['BIOMEDE 311','BIOMEDE 474','BIOMEDE 514','BIOMEDE 517','BIOMEDE 504','BIOMEDE 487','BIOMEDE 536','MATH 217','MATH 425','STATS 403','BIOMEDE 503','BIOINF 540','BIOMEDE 490','BIOMEDE 510','MCDB 429','BIOINF 527'],
 ex:['how heart muscle cells change in inherited disease','fitted a computer model to force recordings from single cells','to check which conclusions the data can support','do a PhD in cell mechanics']},
CD:{n:'Computational health',l:'Computing',tr:'biocomp',
 d:'You use data, models and algorithms to answer biological questions and improve care.',
 roles:['Biomedical data scientist','Bioinformatician','Machine learning engineer (health)','Computational researcher','Health informatics analyst'],
 tracks:['biocomp','sysbio','imaging'],
 lead:{picture:'Before modeling anything, ask whether the data can answer the question at all.',judgment:'Know how your model fails and what that failure would do to a patient.',results:'Models drift as new data arrives. Keep checking yours after it works on the test set.'},
 steps:['Use the Biocomputation or Systems Biology track as a filter for Engineering Expertise.','Take EECS 280 and 281 early if you want upper-level EECS courses. Most of them require both.','Build one project on public data such as PhysioNet or NCBI GEO. Plan a registered course such as BIOINF 527 for Profession in Practice.'],
 s:['BIOMEDE 311','BIOMEDE 487','BIOMEDE 417','BIOMEDE 599.026','EECS 445','BIOINF 576','EECS 351','EECS 280','EECS 281','MATH 217','MATH 425','DATASCI 306','STATS 403','BIOINF 547','MCDB 416','BIOINF 527','EECS 441','BIOMEDE 490'],
 ex:['catching disease earlier from routine scans','trained a classifier on a public ECG dataset','to check a model on patients it has never seen','build clinical software that doctors can trust']},
EN:{n:'Startups and innovation',l:'Startups',tr:'device',
 d:'You find a problem worth solving, build a team and make something new. Your technical depth makes the pitch credible.',
 roles:['Startup founder','Product manager (health tech)','Venture capital associate','Innovation lead','Device entrepreneur'],
 tracks:['device'],
 lead:{purpose:'Talk to the people who have the problem before you decide what to build.',direction:'You will decide what to build, who to hire and when to change course, usually without enough information.',judgment:'Technical and business risks trade against each other. Learn to name the one that could end the project.'},
 steps:['Visit the Center for Entrepreneurship (CFE) and ask which programs suit a student with an early idea.','Build real technical depth first. Choose one problem area and use Engineering Expertise to understand it.','Profession in Practice has several approved ENTR courses. ENTR 390.005 or 412 can double as time to work on an idea.'],
 s:['BIOMEDE 332','BIOMEDE 331','BIOMEDE 410','BIOMEDE 442','MECHENG 350','CHE 696 Tech Innovation, Law, & Regulation','ENTR 500','ENTR 520','ENTR 530','ENTR 413','ENTR 408','ES 212','STRATEGY 302','ENTR 390.005','ENTR 412','ENTR 402','ENTR 405','MDP'],
 ex:['making home care easier for older adults','interviewed 20 caregivers and built a prototype from what they said','to drop an idea when users do not need it','start a health-tech company']},
HC:{n:'Healthcare strategy',l:'Strategy',tr:'',
 d:'You work on how hospitals, companies and policy makers decide things, and your engineering background lets you judge the technology yourself.',
 roles:['Healthcare consultant','Health technology strategist','Health policy analyst','Hospital administrator','Market access analyst'],
 tracks:['device','prehealth'],
 lead:{picture:'Clients often describe a symptom. Find the cause, then work out who gains or loses from each fix.',comm:'You will need trust from people at every level of an organization. Listen first, then explain the technical part plainly.',direction:'A good analysis ends in a decision someone can act on, with an owner and a date.'},
 steps:['Use Cross-Disciplinary credits for approved business and public health courses such as STRATEGY 302, TO 302 and PUBHLTH 200.','Ask early about a Ross business minor or dual degree, because either one affects your whole plan.','Health economics and policy courses are not on the approved list. Get pre-approval before you enroll in one.'],
 s:['BIOMEDE 332','BIOMEDE 331','BIOMEDE 442','BIOMEDE 487','IOE 413','IOE 333','CHE 696 Tech Innovation, Law, & Regulation','STRATEGY 302','TO 302','MO 302','PUBHLTH 200','ENTR 560','BIOMEDE 550','ENTR 390.005','ENTR 412','MDP','BIOMEDE 490'],
 ex:['why useful devices take so long to reach hospitals','compared how two clinics schedule imaging','to ask who makes the decision before I analyze it','work in healthcare consulting']}
};
const YEARSTEP={
 first:'You have time. Use the next two semesters to test your top direction cheaply: attend one talk, visit one lab or speak to one person who does the job.',
 soph:'Most depth courses need BIOMEDE 211, 221, 231 or 241 first. Check the prerequisites in your plan before you register.',
 upper:'Run your audit in Wolverine Access, then enter the courses you have already taken in the course plan. It will show what is left.'};
