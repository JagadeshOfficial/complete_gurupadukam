const sqlite3 = require('sqlite3').verbose();
const db = new sqlite3.Database('./gurupadukam.db');

const p2_desc = `✦ Consecrated Scripture Shloka
"లక్ష్మీ శ్రేష్ఠాం సతీం దేవీం సర్వ మంగళ దాయినీమ్।కుంకుమేనార్చయామ్యద్య త్వాం నమామి హరిప్రియే॥"

తాత్పర్యము (Telugu Meaning):
• లక్ష్మీ శ్రేష్ఠాం సతీం దేవీం: దేవేరులలో శ్రేష్ఠురాలైన, పరమ పతివ్రత అయిన ఓ లక్ష్మీదేవి! • సర్వ మంగళ దాయినీమ్: సమస్త శుభాలను, మంగళాలను ప్రసాదించే తల్లి! • కుంకుమేనార్చయామ్యద్య: ఈ పవిత్రమైన కుంకుమతో నిన్ను పూజిస్తూ (నా నుదుట) ధరిస్తున్నాను. • త్వాం నమామి హరిప్రియే: శ్రీమహావిష్ణువుకు అత్యంత ప్రియమైన ఓ జననీ! నీకు నమస్కరిస్తున్నాను.

Scriptural Significance of Keeping It:
Sourced from Telangana. Handcrafted using the original ancient process: 100% pure premium Kumkum stones are stone-ground along with yellow horns (turmeric horns) for a highly divine, chemical-free red powder. Priced at ₹189 per 200g of peerless purity. Applied on the Ajna Chakra, it balances energies and wards off negative vibrations.`;

const p1_desc = `✦ Consecrated Scripture Shloka
"హరిద్రాం ధారయేద్దేవీం సంపదం సౌభాగ్య దాయినీమ్।సర్వ దారిద్ర్య నాశినీం గౌరీం త్వాం నమామ్యహమ్॥"

తాత్పర్యము (Telugu Meaning):
• హరిద్రాం ధారయేద్దేవీం: ఐశ్వర్యప్రదాత, దేవి స్వరూపమైన ఈ పసుపును ధరిస్తున్నాను. • సంపదం సౌభాగ్య దాయినీమ్: సంపదలను, దీర్ఘసుమంగళీత్వాన్ని (సౌభాగ్యాన్ని) ప్రసాదించే తల్లి. • సర్వ దారిద్ర్య నాశినీం: సమస్త ఆర్థిక, మానసిక దారిద్ర్యాలను/కష్టాలను నశింపజేసేది. • గౌరీం త్వాం నమామ్యహమ్: అటువంటి మంగళప్రదరాలైన గౌరీ దేవికి నేను నమస్కరిస్తున్నాను.

Scriptural Significance of Keeping It:
Awaiting for FSSAI license, post which we will be back. Traditionally hand-ground with stone cylinders to retain all natural oils and colors, safe and highly sacred for home thresholds and pujas.`;

const p4_desc = `✦ Consecrated Scripture Shloka
"ఐశ్వర్యమస్తు భయనాశనమస్తు నిత్యంఆరోగ్యమస్తు సకలార్థ లాభమస్తు।జ్ఞానాభివృద్దిరస్తు శత్రుక్షయమస్తు నిత్యంభస్మధారణాత్ సర్వసౌఖ్యమస్తు॥"

తాత్పర్యము (Telugu Meaning):
• ఐశ్వర్యమస్తు భయనాశనమస్తు నిత్యం: ఈ భస్మాన్ని ధరించడం వల్ల నాకు నిరంతరం ఐశ్వర్యం లభించుగాక, సమస్త భయాలు నశించుగాక. • आरोग्यమస్తు సకలార్థ లాభమస్తు: నిండు ఆరోగ్యం చేకూరుగాక, నేను చేసే పనులన్నింటిలో లాభం (విజయం) కలుగుగాక. • జ్ఞానాభివృద్దిరస్తు శత్రుక్షయమస్తు నిత్యం: నాలో జ్ఞానం వృద్ధి చెందుగాక, నాలోని అంతర్గత శత్రువులు (కామ, క్రోధ, లోభాలు) మరియు బాహ్య శత్రువులు నశించుగాక. • భస్మధారణాత్ సర్వసౌఖ్యమస్తు: ఈ పవిత్ర భస్మ ధారణ వల్ల నాకు సర్వసౌఖ్యాలు, ప్రశాంతత లభించుగాక.

Scriptural Significance of Keeping It:
Applied as three horizontal lines (Tripundra) on the forehead. Burning pure cow dung with herbs creates a sacred ash that physically cools the forehead and sinuses, subdues hyper-activity, settles the nervous system, and symbolizes absolute surrender to the formless Divine.`;

const p3_desc = `✦ Consecrated Scripture Shloka
"చందనస్య మహత్పుణ్యం పవిత్రం పాపనాశనమ్ । తాప-త్రయ-హరం నిత్యం శాంతి-సౌఖ్య-ప్రదాయకమ్ ॥"

తాత్పర్యము (Telugu Meaning):
చందన లేపనం నుదుట ధరించడం వల్ల మెదడు ప్రశాంతతను పొందుతుంది. ఇది తీవ్రమైన తాపాన్ని, కోపాన్ని అణచివేసే అత్యుత్తమ ద్రవ్యం.

Scriptural Significance of Keeping It:
Applied to the third eye center or chest during prayers. Authentic sandalwood paste possesses powerful cooling and anti-inflammatory properties, physically subduing blood pressure, pacifying irritability, and providing profound mental clarity and spiritual tranquility.`;

db.serialize(() => {
  db.run("UPDATE products SET name = 'Organic Traditional Kumkum', name_te = 'పవిత్ర కుంకుమ', description = ? WHERE id = 'p2'", [p2_desc]);
  db.run("UPDATE products SET name = 'Organic Traditional Pasupu', name_te = 'పవిత్ర పసుపు', description = ? WHERE id = 'p1'", [p1_desc]);
  db.run("UPDATE products SET name = 'Premium Sacred Vibhuti', name_te = 'పవిత్ర భస్మం', description = ? WHERE id = 'p4'", [p4_desc]);
  db.run("UPDATE products SET name = 'Premium Pure Sandalwood (Gandham)', name_te = 'సుగంధ చందన లేపనం', description = ? WHERE id = 'p3'", [p3_desc]);
  console.log("DB Updated Successfully");
});
db.close();
