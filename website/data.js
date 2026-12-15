const wow = 'https://www.wowhead.com/forever/';
const gearGuide = wow + 'guide/classes/mage/frost/bis-gear';
const tierGuide = 'https://www.neverff.com/wow-forever/tier-0-5-quest-chain';
const onyGuide = wow + 'guide/raids/onyxias-lair-attunement-guide';
const realGuide = wow + 'guide/currency/tarnished-undermine-real-overview';
const quest = id => wow + 'quest=' + id;
const item = id => wow + 'item=' + id;
const step = (title, from, action, to, url) => ({title, from, action, to, url});
const maxwell = 'Marshal Maxwell · Morgan’s Vigil, Burning Steppes (84.7, 69.0)';
const deliana = 'Deliana · High Seat, Ironforge (43.6, 52.0)';
const mux = 'Mux Manascrambler · Gadgetzan, Tanaris';
const anthion = 'Anthion Harmon · vor dem Haupttor von Stratholme';
const falrin = 'Falrin Treeshaper · Athenaeum, Dire Maul';
const bodley = 'Bodley · am Eingang zu Blackrock Spire';
const windsor = 'Marshal Windsor · Gefängnistrakt, BRD';
const helendis = 'Helendis Riverhorn · Morgan’s Vigil, Burning Steppes (85.6, 69.0)';
const solomon = 'Magistrate Solomon · Lakeshire, Redridge (24.8, 44.2)';
const bolvar = 'Highlord Bolvar Fordragon · Stormwind Keep (80.0, 38.6)';
const haleh = 'Haleh · Mazthoril, Winterspring (54.6, 51.2)';
const pix = 'Pix Xizzix · Booty Bay, Stranglethorn Vale (28.4, 75.8)';
const routes = [
  {id:'eye', name:'Eye of the Beast · Allianz', zone:'LBRS · Burning Steppes · UBRS', note:'Die Questbelohnung gibt dir auf Abruf Zaubertrefferchance. Als Horde startest du bei Warlord Goretooth in Kargath und wählst das Trinket bei Thralls For The Horde! nach dem Rend-Kill.', links:[['Allianz-Questreihe', 'https://playermanual.com/games/world-of-warcraft/forever/dungeons-raids/general-drakkisaths-command-demise-blackhands-breadth/'],['Horde-Questweg',onyGuide+'#horde-quests-for-onyxias-lair-attunement-in-forever']], steps:[
    step('General Drakkisath’s Command looten','Overlord Wyrmthalak · LBRS-Endboss','Ab Sturmwind zum Blackrock Mountain. Wenn du Morgan’s Vigil als Flugpunkt hast, flieg dorthin. Sonst reite über Elwynn und Lakeshire nach Norden in die Burning Steppes. Besiege Wyrmthalak in LBRS, loote und lies den Brief.',maxwell,quest(5089)),
    step('General Drakkisath’s Demise annehmen',maxwell,'Gib den Auftrag ab und nimm die Folgequest direkt mit.',maxwell,quest(5102)),
    step('General Drakkisath besiegen','Upper Blackrock Spire','Such eine UBRS-Gruppe mit Seal of Ascension zum Öffnen der Tür. Nimm die Quest vor dem Kill an.',maxwell,quest(5102)),
    step('Eye of the Beast auswählen',maxwell,'Gib General Drakkisath’s Demise ab und wähle Eye of the Beast als Questbelohnung.',maxwell,item(13968))
  ]},
  {id:'blackrock',name:'Blackrock Spire farmen',zone:'LBRS · UBRS',note:'Erst LBRS für den Brief und mehrere frühe Rüstungsteile, danach UBRS für Kopf und Trinkets.',links:[['Dungeon-Loot',gearGuide]],steps:[
    step('LBRS – Omokk, Voone und Zigris','Blackrock Mountain · Lower Blackrock Spire','Farm Skyshroud Leggings bei Highlord Omokk, Kayser’s Boots of Precision bei War Master Voone und Hands of Power bei Quartermaster Zigris. Halte nach Magister’s Bindings Ausschau.','Drops direkt looten',gearGuide),
    step('UBRS – General Drakkisath','Blackrock Mountain · Upper Blackrock Spire','Farm Spellweaver’s Turban und Draconic Infused Emblem. Wenn Eye of the Beast oder Drakefire Amulet aktiv sind, erledige sie beim selben Kill.','Drops direkt looten',gearGuide)
  ]},
  {id:'reals',name:'Reals & Booty Bay',zone:'Booty Bay · Endgame-Dungeons',note:'Der Ring ist dein erster Kauf. Nimm die Weekly mit, bevor du deine Dungeonrunde startest.',links:[['Währung und Händler',realGuide],['Video','https://www.youtube.com/watch?v=tVyDklbcqmE']],steps:[
    step('Show Me the Money!',pix,'Nimm die Einführungsquest mit und loote Reals von passenden Dungeonbossen. Prüfe das aktive Ziel im Questlog.',pix,quest(83934)),
    step('In Demand für diese Woche',pix,'Nimm die aktuelle Variante an und besiege die im Questlog genannten Bosse.',pix,'https://wofwforever.com/en/guides/wow-forever-weekly-dungeon-quest/'),
    step('Die ersten 75 Reals ausgeben',pix,'Kaufe Channeler’s Ring. Danach haben je nach Loot Arcanoweave Cloak für 75 oder Weakness Analyzer für 125 Reals Vorrang.','Kauf direkt bei Pix Xizzix',item(272406))
  ]},
  {id:'scho',name:'Scholomance & Stratholme',zone:'Western · Eastern Plaguelands',note:'Scholo für die Schultern und deinen späteren Stab. Strat für den Hals und mögliche Alternativen.',links:[['Loot nach Slot',gearGuide]],steps:[
    step('Scholomance','Scholomance · Caer Darrow','Farm die unteren Bosse für Burial Shawl. Besiege abschließend Darkmaster Gandling für Headmaster’s Charge und Bonecreeper Stylus.','Drops direkt looten',gearGuide),
    step('Stratholme – Willey','Stratholme · Live-Seite','Besiege Cannon Master Willey für Nacreous Shell Necklace.','Drop direkt looten',item(22403)),
    step('Stratholme – Ramstein','Stratholme · Untoten-Seite','Farm Soulstealer Mantle bei Ramstein als Schulteralternative mit Hit.','Drop direkt looten',gearGuide)
  ]},
  {id:'princess',name:'Songstone of Ironforge · Allianz',zone:'Ironforge · Burning Steppes · BRD',note:'Planbarer Ring für Allianz. Die Horde-Alternative ist Eye of Orgrimmar aus The Princess Saved?.',links:[['Allianz-Questkette','https://wowfah.com/quest/the-princesss-surprise-4363'],['Horde-Quest',quest(4004)]],steps:[
    step('The Smoldering Ruins of Thaurissan – Geschichte','Royal Historian Archesonus · High Seat, Ironforge','Hör dir ihre Geschichte an und nimm die Folgequest.','Royal Historian Archesonus · Ironforge',quest(3702)),
    step('The Smoldering Ruins of Thaurissan – Relikte','Royal Historian Archesonus · High Seat, Ironforge','Untersuche 12 Thaurissan Relics in den Ruinen in Burning Steppes.','Royal Historian Archesonus · Ironforge',quest(3701)),
    step('Kharan Mighthammer','King Magni Bronzebeard · High Seat, Ironforge','Such Kharan in einer Zelle im Gefängnistrakt von Blackrock Depths.','Kharan Mighthammer · BRD',quest(4341)),
    step('The Bearer of Bad News','Kharan Mighthammer · BRD','Bring seine Nachricht zu Magni.','King Magni · Ironforge',quest(4361)),
    step('The Fate of the Kingdom','King Magni · Ironforge','Töte Emperor Dagran Thaurissan in BRD. Moira muss am Leben bleiben.','Princess Moira Bronzebeard · Thronsaal, BRD',quest(4362)),
    step('The Princess’s Surprise','Princess Moira Bronzebeard · Thronsaal, BRD','Kehre zu Magni zurück und wähle Songstone of Ironforge.','King Magni · Ironforge',quest(4363))
  ]},
  {id:'ony',name:'Onyxia-Zugang · Allianz',zone:'Burning Steppes · BRD · Sturmwind · UBRS',note:'Für den Raid brauchst du das Drakefire Amulet im Inventar. Als Horde startest du bei Warlord Goretooth in Kargath. Der Wowhead-Guide enthält beide Fraktionen.',links:[['Wowhead-Komplettguide',onyGuide],['Allianz-Video','https://www.youtube.com/watch?v=V8UF2oirMkM']],steps:[
    step('Dragonkin Menace',helendis,'Töte im Osten der Burning Steppes 15 Black Broodlings, 10 Black Dragonspawn, 4 Black Wyrmkin und 1 Black Drake.',helendis,quest(4182)),
    step('The True Masters – nach Lakeshire',helendis,'Bring Helendis’ Brief zum Magistrat.',solomon,quest(4183)),
    step('The True Masters – nach Sturmwind',solomon,'Bring die Nachricht zu Bolvar.',bolvar,quest(4184)),
    step('The True Masters – Lady Katrana Prestor',bolvar,'Sprich mit Lady Katrana Prestor im Keep und kehre zu Bolvar zurück.',bolvar,quest(4185)),
    step('The True Masters – zurück nach Lakeshire',bolvar,'Bring Bolvars Erlass zum Magistrat.',solomon,quest(4186)),
    step('The True Masters – zu Maxwell',solomon,'Melde dich in Morgan’s Vigil.',maxwell,quest(4223)),
    step('The True Masters – Ragged John',maxwell,'Sprich mit Ragged John in seiner Höhle nördlich der Ruins of Thaurissan (65.0, 23.6).',maxwell,quest(4224)),
    step('Marshal Windsor',maxwell,'Geh in Blackrock Depths kurz nach dem Eingang rechts in den Gefängnistrakt.',windsor,quest(4241)),
    step('Abandoned Hope',windsor,'Überbringe Windsors Nachricht. Danach wird der Questbrief lootbar.',maxwell,quest(4242)),
    step('A Crumpled Up Note','BRD-Gegner oder Quarry Slaves vor dem Eingang','Loote den Brief nach Abandoned Hope und starte ihn per Rechtsklick.',windsor,quest(4264)),
    step('A Shred of Hope',windsor,'Töte General Angerforge und Golem Lord Argelmach und loote beide Dokumente.',windsor,quest(4282)),
    step('Jail Break!',windsor,'Eskortiere Windsor aus dem Gefängnis und beschütze ihn.',maxwell,quest(4322)),
    step('Stormwind Rendezvous',maxwell,'Sprich am Stadttor mit Squire Rowe (71.2, 89.0), um Windsor zu rufen.','Reginald Windsor · Stadttor, Sturmwind',quest(6402)),
    step('The Great Masquerade','Reginald Windsor · Stadttor, Sturmwind','Eskortiere Windsor bis zum Keep und nimm am Ereignis teil.',bolvar,quest(6403)),
    step('The Dragon’s Eye',bolvar,'Geh in Winterspring zum Ende der Mazthoril-Höhle. Die Bodenrune bei 52.8, 55.8 bringt dich zu Haleh.',haleh,quest(6501)),
    step('Drakefire Amulet',haleh,'Nimm die Quest vor UBRS an. Töte Drakkisath, loote sein Blut und bring es zu Haleh.',haleh,quest(6502))
  ]}
];

const t = (title, from, action, to = from) => step(title, from, action, to, tierGuide);
routes.push({id:'tier',name:'Sorcerer’s Regalia · T0.5',zone:'Ironforge · Tanaris · mehrere Dungeons',note:'Starte mit den Armschienen. Für die Krone brauchst du die letzte Stufe. Die Horde beginnt bei Mokvar in Orgrimmar mit 15 Silithus Venom Samples und gibt die Set-Teile bei ihm ab.',links:[['Wowhead-Materialliste',wow+'guide/tier-05-dungeon-set-2-quest-locations-rewards'],['Video','https://www.youtube.com/watch?v=Tubhcwf-EyY']],steps:[
  t('An Earnest Proposition',deliana,'Bring Magister’s Bindings, 15 Winterspring Blood Samples und 20 Gold. Belohnung: Sorcerer’s Bindings.'),
  t('A Supernatural Device',deliana,'Bring den Behälter nach Tanaris.',mux),
  t('The Ectoplasmic Distiller',mux,'Bring 1 Delicate Arcanite Converter, 4 Greater Eternal Essence, 10 Stonescale Oil, 25 Volcanic Ash und 40 Gold.'),
  t('Hunting for Ectoplasm',mux,'Setze den Distiller bei Geistern in Silithus, Winterspring und Eastern Plaguelands ein. Sammle 12 Ectoplasm pro Zone.'),
  t('A Portable Power Source',mux,'Hol den Magma Core von Magma Lord Bokk in Burning Steppes.'),
  t('A Shifty Merchant',mux,'Kaufe den Fel Elemental Rod beim Imp am Anfang von Darkwhisper Gorge, Winterspring.'),
  t('Return to Deliana',mux,'Bring den Ghost Revealer nach Ironforge. Damit kannst du später Anthion und Bodley sehen.',deliana),
  t('Just Compensation',deliana,'Tausche Magister’s Belt und Gloves gegen Sorcerer’s Belt und Gauntlets.'),
  t('In Search of Anthion',deliana,'Benutze den Ghost Revealer am Haupttor.',anthion),
  t('Dead Man’s Plea',anthion,'Rette Ysida im zeitbegrenzten Untoten-Run und besiege Baron Rivendare.','Ysida Harmon · Stratholme'),
  t('Proof of Life','Ysida Harmon · Stratholme','Bring Anthion die Nachricht.',anthion),
  t('Anthion’s Strange Request',anthion,'Bring 3 Dark Iron Bars, 20 Enchanted Leather, 3 Mooncloth und 4 Cured Rugged Hides.'),
  t('Anthion’s Old Friend',anthion,'Such Falrin in der Bibliothek von Dire Maul.',falrin),
  t('Falrin’s Vendetta',falrin,'Sammle 25 Ogre Warbeads von Ogern in Dire Maul oder Blackrock Spire.'),
  t('The Instigator’s Enchantment',falrin,'Bring Jeering Spectre’s Essence, 4 Dark Runes und 8 Large Brilliant Shards.'),
  t('The Challenge',falrin,'Setz das Banner of Provocation in der BRD-Arena und besiege Theldren samt Gladiatoren.',anthion),
  t('Anthion’s Parting Words',anthion,'Tausche Magister’s Boots, Leggings und Mantle in Ironforge ein.',deliana),
  t('Bodley’s Unfortunate Fate',deliana,'Benutze den Ghost Revealer am Spire-Eingang.',bodley),
  t('Three Kings of Flame',bodley,'Sammle die drei im Questlog genannten Relikte und das Hallowed Brazier.'),
  t('Components of Importance',bodley,'Besorge die auf deiner Questvariante genannte Komponente.'),
  t('The Left Piece of Lord Valthalak’s Amulet',bodley,'Ruf den zu deiner Variante gehörenden Dungeonboss mit dem Brazier of Beckoning und besiege ihn.'),
  t('I See Alcaz Island In Your Future…',bodley,'Sammle 20 Bloodkelp bei Strashaz-Naga auf Alcaz Island in Dustwallow Marsh.'),
  t('More Components of Importance',bodley,'Besorge die zweite im Questlog genannte Komponente.'),
  t('The Right Piece of Lord Valthalak’s Amulet',bodley,'Ruf den zweiten Dungeonboss mit dem Brazier und besiege ihn.'),
  t('Final Preparations',bodley,'Sammle 40 Blackrock Bracers und bring 1 Flask of Supreme Power.'),
  t('Mea Culpa, Lord Valthalak',bodley,'Beschwöre Valthalak in UBRS, besiege ihn und benutze das Amulett an seinem Körper.','Spirit of Lord Valthalak · UBRS'),
  t('Return to Bodley','Spirit of Lord Valthalak · UBRS','Melde dich wieder bei Bodley.',bodley),
  t('Back to the Beginning',bodley,'Kehre nach Ironforge zurück.',deliana),
  t('Saving the Best for Last',deliana,'Tausche Magister’s Crown und Robes gegen die letzten zwei Sorcerer-Teile.')
]});

routes.push(
  {id:'alterac',name:'Wand of Biting Cold',zone:'Alterac Mountains · Alterac Valley',note:'Frost-Zauberstab über die einmalige Schlachtfeld-Quest. Die Wartezeit hängt von der Queue und dem Match ab.',links:[['Allianz-Quest',quest(8271)],['Horde-Quest',quest(8272)],['Alterac-Guide','https://www.youtube.com/watch?v=7f-gGDby9YU']],steps:[
    step('Schlachtfeld-Quest annehmen','Prospector Stonehewer (Allianz, 40.6, 79.6) oder Voggah Deathgrip (Horde, 63.8, 60.5) · Alterac Mountains','Nimm The Battle of Alterac beziehungsweise The Battle for Alterac an. Melde dich für Alterac Valley an.','Dein fraktionseigener Questgeber',quest(8271)),
    step('Feindlichen General besiegen','Alterac Valley','Erfülle das Ziel im Questlog im Schlachtfeld. Allianz besiegt Drek’Thar, Horde Vanndar Stormpike.','Prospector Stonehewer oder Voggah Deathgrip','https://www.youtube.com/watch?v=7f-gGDby9YU'),
    step('Wand of Biting Cold auswählen','Prospector Stonehewer oder Voggah Deathgrip','Gib die Folgequest Hero of the Stormpike bzw. Hero of the Frostwolf ab und wähle den Zauberstab.','Dein fraktionseigener Questgeber',item(19108))
  ]},
  {id:'staffs',name:'Frost-Waffen farmen',zone:'Dire Maul · Scholomance · Auktionshaus',note:'Der Elemental Mage Staff ist ein starkes Frost-Ziel. Rod of the Ogre Magi und Headmaster’s Charge sind Alternativen aus Dungeons.',links:[['Frost-Waffenvergleich',gearGuide]],steps:[
    step('Waffenpreise vergleichen','Auktionshaus','Suche nach Elemental Mage Staff oder Sageblade. Berücksichtige bei der Einhandwaffe auch die Nebenhand.','Kauf optional',gearGuide),
    step('Dire Maul North – Tribute Run','Dire Maul North · Feralas','Suche gezielt eine Tribute-Gruppe. Lass möglichst viele der Ogerbosse vor King Gordok am Leben und prüfe die Tributtruhe auf Rod of the Ogre Magi.','Tributtruhe nach dem Endkampf',gearGuide),
    step('Dire Maul East – Pusillin','Dire Maul East · Feralas','Sprich mit Pusillin und folge ihm bis zum Kampf. Besiege ihn für die Chance auf Obsidian Bauble.','Drop direkt looten',gearGuide),
    step('Scholomance – Darkmaster Gandling','Scholomance · Caer Darrow','Besiege Gandling für Headmaster’s Charge oder Witchblade. Bonecreeper Stylus kann dabei ebenfalls droppen.','Drops direkt looten',gearGuide)
  ]}
);

// Impact and effort are estimates for a fresh level-60 Frost Mage.
const upgrades = [
 ['eye','Eye of the Beast','Trinket','','Quest',5,2,'Planbares Trinket mit Zaubertrefferchance auf Abruf.','eye','Allianz: LBRS-Brief lesen, bei Maxwell abgeben, Drakkisath töten. Horde: For The Horde! bei Thrall annehmen und Rend in UBRS besiegen.',item(13968)],
 ['biting','Wand of Biting Cold','Zauberstab','','Quest',5,2,'Frost-Schadensbonus aus einer einmaligen Schlachtfeld-Quest.','alterac','Nimm die Alterac-Quest deiner Fraktion an und wähle den Zauberstab als Belohnung.',item(19108)],
 ['turban','Spellweaver’s Turban','Kopf','Red Mageweave Headband','Dungeon',5,3,'Großes Kopf-Upgrade mit Hit. Der Boss ist ohnehin dein Questziel.','blackrock','Mit einer UBRS-Gruppe General Drakkisath besiegen und auf den Turban rollen.',item(22267)],
 ['ring','Channeler’s Ring','Ring','Woodseed Hoop','Händler',5,2,'Garantierter Kauf mit Hit und Spell Power. Reserviere dafür deine ersten 75 Reals.','reals','75 Reals sammeln und zu Pix Xizzix in Booty Bay gehen.',item(272406)],
 ['shawl','Burial Shawl','Schultern','Black Mageweave Shoulders','Dungeon',5,3,'Großes Schulter-Upgrade aus einem Dungeon mit mehreren weiteren Zielen.','scho','In Scholomance die unteren Bosse für den Zonen-Drop farmen.',gearGuide],
 ['songstone','Songstone of Ironforge','Ring','Philanthropist’s Ring','Quest',4,3,'Planbarer zweiter Ring, sobald du die Allianz-Kette abschließt.','princess','In Ironforge starten, Moira im BRD-Endkampf am Leben lassen und den Ring bei Magni auswählen.',quest(4363)],
 ['boots','Kayser’s Boots of Precision','Füße','Wolfrunner Shoes','Dungeon',4,3,'Raid-Hit während du die Vorquest fürs Auge holst.','blackrock','War Master Voone in LBRS besiegen und die Schuhe looten.',item(22231)],
 ['emblem','Draconic Infused Emblem','Trinket','','Dungeon',4,3,'Zweites Trinket, besonders interessant für Onyxia.','blackrock','General Drakkisath in UBRS besiegen.',gearGuide],
 ['legs','Skyshroud Leggings','Beine','Incanter’s Pantaloons','Dungeon',3,3,'Zwischenupgrade auf der LBRS-Runde.','blackrock','Highlord Omokk in LBRS besiegen. Später gegen Sorcerer’s Leggings tauschen.',gearGuide],
 ['hands','Hands of Power','Hände','Dreamweave Gloves','Dungeon',3,3,'Dungeon-Alternative, bevor deine T0.5-Handschuhe fertig sind.','blackrock','In LBRS Quartermaster Zigris besiegen.',gearGuide],
 ['neck','Nacreous Shell Necklace','Hals','','Dungeon',4,3,'Langfristiges Hals-Upgrade mit Zauberwerten.','scho','Auf der Live-Seite von Stratholme Cannon Master Willey besiegen.',item(22403)],
 ['elemental','Elemental Mage Staff','Waffe','','Auktionshaus',5,4,'Starkes Frost-Endziel mit Frost- und Feuerschaden. Der Preis hängt vom Server ab.','staffs','Handelbaren World Drop im Auktionshaus suchen. Bei hohem Preis zuerst einen Dungeon-Stab anpeilen.',item(944)],
 ['ogre','Rod of the Ogre Magi','Waffe','','Dungeon',4,3,'Farmbare Zweihand-Alternative aus der Tributtruhe.','staffs','Dire Maul North als Tribute Run abschließen und die Truhe öffnen.',item(18534)],
 ['staff','Headmaster’s Charge','Waffe','','Dungeon',4,4,'Starker Dungeon-Stab, wenn er beim Scholomance-Farm fällt.','staffs','Darkmaster Gandling in Scholomance farmen.',gearGuide],
 ['wand','Bonecreeper Stylus','Zauberstab','Nether Force Wand','Dungeon',2,3,'Mitnehmen, wenn du ohnehin Gandling farmst.','scho','Darkmaster Gandling am Ende von Scholomance besiegen.',gearGuide],
 ['bauble','Obsidian Bauble','Nebenhand','Personal Spellbook','Dungeon',2,3,'Alternative, wenn du vorerst Einhand spielst.','', 'In Dire Maul East Pusillin verfolgen und besiegen.',gearGuide],
 ['icelord','Tome of the Ice Lord','Nebenhand','','Ruf',3,5,'Frost-Nebenhand für ein Einhand-Setup bei ehrfürchtigem Alterac-Ruf.','alterac','Ehrfürchtig bei Stormpike Guard oder Frostwolf Clan werden und beim Fraktionshändler nachsehen.',gearGuide],
 ['timber','Mantle of the Timbermaw','Schultern','','Handwerk',4,2,'Handelbare Alternative zu Burial Shawl und zum langen T0.5-Pfad.','','Im Auktionshaus nachsehen oder bei einem Schneider mit Rezept herstellen lassen.',gearGuide],
 ['boreal','Boreal Mantle','Schultern','','Dungeon',2,3,'Frost-spezifische Zwischenlösung für eine BRD-Runde.','princess','Warder Stilgiss im Vault von Blackrock Depths besiegen.',gearGuide],
 ['darkrobes','Robes of Dark Summons','Brust','','Dungeon',4,3,'Gute Brust für den Raid-Einstieg.','','Impaan the Imprisoner in Blackmaw Hold besiegen.',gearGuide],
 ['bindings','Sorcerer’s Bindings','Handgelenke','Manacle Cuffs','Quest',3,2,'Erste T0.5-Stufe mit überschaubarer Questkette.','tier','Magister’s Bindings besorgen und bei Deliana An Earnest Proposition abschließen.',tierGuide],
 ['gauntlets','Sorcerer’s Gauntlets','Hände','Dreamweave Gloves','Quest',4,4,'Starkes Einzelteil und Teil deines 4er-Ziels.','tier','Bis Just Compensation spielen und Magister’s Belt und Gloves bei Deliana eintauschen.',tierGuide],
 ['tierlegs','Sorcerer’s Leggings','Beine','Incanter’s Pantaloons','Quest',4,5,'Hit und Teil deines 4er-Ziels.','tier','Timed-Strat- und Anthion-Kette beenden. Magister’s Leggings bei Anthion’s Parting Words eintauschen.',tierGuide],
 ['sandals','Sorcerer’s Sandals','Füße','Wolfrunner Shoes','Quest',4,5,'Teil deines 4er-Ziels nach der Anthion-Kette.','tier','Magister’s Boots besorgen und bei Anthion’s Parting Words eintauschen.',tierGuide],
 ['mantle','Sorcerer’s Mantle','Schultern','Black Mageweave Shoulders','Quest',3,5,'Option fürs 6er-Set. Burial Shawl ist das frühere Ziel.','tier','Magister’s Mantle bei Anthion’s Parting Words eintauschen.',tierGuide],
 ['crown','Sorcerer’s Crown','Kopf','Red Mageweave Headband','Quest',3,5,'Option fürs 6er-Set nach der vollständigen Questreihe.','tier','Saving the Best for Last bei Deliana mit Magister’s Crown und Robes abschließen.',tierGuide],
 ['cloak','Arcanoweave Cloak','Rücken','Spritecaster Cape','Händler',2,3,'Endziel für den Rücken. Ring und schwächere Slots zuerst.','reals','Weitere 75 Reals sammeln und den Umhang bei Pix kaufen.',realGuide],
 ['weak','Weakness Analyzer','Trinket','Fire Ruby / Royal Seal','Händler',3,4,'Planbare Option, wenn sich der zweite gute Trinket-Drop zieht.','reals','125 Reals bei Pix Xizzix eintauschen.',item(272438)],
 ['sash','Ban’thok Sash','Gürtel','Stormpike Cloth Girdle','Dungeon',2,3,'Mitnehmen, wenn du ohnehin für die Prinzessin oder Windsor in BRD bist.','princess','In der Ring-of-Law-Arena muss Ok’thor the Breaker erscheinen. Besiege ihn für die Dropchance.',gearGuide],
 ['archbelt','Belt of the Archmage','Gürtel','','Handwerk',3,4,'Starkes Endziel mit je nach Server hohen Materialkosten.','','Im AH suchen oder einen Schneider mit Rezept beauftragen.',gearGuide],
 ['archrobe','Robe of the Archmage','Brust','','Handwerk',3,5,'Starkes Ziel für Magier mit Schneiderei.','','Als Schneider selbst herstellen. Robes of Dark Summons sind die Dungeon-Alternative.',gearGuide],
 ['sage','Sageblade','Waffe','Dire Nail of Magic','Handwerk',2,5,'Teures Einhand-Endziel. Mit starker Nebenhand zusammen bewerten.','','Im AH suchen oder einen Schmied mit Rezept beauftragen.',gearGuide]
].map(([id,name,slot,,type,impact,effort,why,route,how,url])=>({id,name,slot,type,impact,effort,why,route,how,url}));
