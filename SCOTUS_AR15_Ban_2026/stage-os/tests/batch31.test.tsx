import assert from 'node:assert/strict';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {StageOS} from '../src/StageOS';
import {sourceById} from '../src/config';
import {lineSourceAt, lineSources} from '../src/lineSources';
import {phraseAt} from '../src/scenesFeatures';
import {GUN_MURDERS_2019} from '../src/scenesGunMurders';
import {normalizedWords} from '../src/timing';

const LINES = [
  "Earlier, Sauer explained how machine guns came to be banned. He said, quote: you see the Capones, you know, that gangsters are using them. Al Capone was the son of Italian immigrants, and that picture has a history. In nineteen eleven, New York's Sullivan Act made it a crime to carry a handgun without a license. The first person convicted was Marino Rossi, an Italian immigrant. He said he carried a gun because he feared the Black Hand, a name for extortion gangs. The judge gave him a year in Sing Sing and told him, quote: It is unfortunate that this is the custom with you and your kind. In nineteen twenty-four, a Tennessee senator wanted a federal law on pistols in interstate commerce. He put a Memphis report in the Congressional Record to support it. A speaker in that report asked, quote: Can not we, the dominant race, upon whom depends the enforcement of the law, so enforce the law that we will prevent the colored people from preying upon each other? In nineteen fifty-six, after his house was bombed, Doctor Martin Luther King Junior asked for a pistol permit. The sheriff in Montgomery refused. Historians dispute why New York passed the Sullivan Act. The pattern in how officials used their discretion is plain to me. When one official decides who is worthy, a permit law works as a ban for the people that official dislikes.",
  "Now follow the violence. Washington banned alcohol, and an illegal market took over the trade. The killing rate peaked in nineteen thirty-three, the last year of Prohibition. Six months after repeal, Congress passed the National Firearms Act. The committee report gave its reason, quote: The gangster as a law violator must be deprived of his most dangerous weapon, the machine gun. I see the same loop in the eighties and nineties. Government redlining helped build poor, segregated neighborhoods. The drug war kept the trade illegal, and the crack market brought guns and killing into those neighborhoods. Then politicians used that violence to sell new gun bans. In my view, the government helped create the chaos, and then used the chaos as its reason to take a right.",
  "Here's the bait and switch. The first nineteen thirty-four bill covered pistols and revolvers. In the FBI count for twenty nineteen, handguns were used in at least six of every ten gun murders. Rifles of every kind were confirmed in fewer than four of every hundred. Before the bill passed, Congress took them out. The committee report says the law taxes any other gun that may be concealed on the person, quote: except a pistol or revolver. So a law about guns you can hide left out the gun that hides best. The report even defends keeping a pistol, quote: for his own protection without any restriction. Fifty-four years later, a gun-control group wrote the next step down. In nineteen eighty-eight, Josh Sugarmann argued that so-called assault weapons were a new topic, and that the public's confusion about machine guns could help pass restrictions. In my reading, the handgun was the problem they named, and the rifle was the gun they could reach.",
  "Now look at the power they used. Attorney General Homer Cummings told Congress in nineteen thirty-four, quote: we have no inherent police powers to go into certain localities and deal with local crime. So they reached for a tax. Two hundred dollars matched the average cost of a machine gun, which made it a one hundred percent tax. Congressman Fred Vinson asked whether the bill used the taxing power to do indirectly what Congress could not do directly. The Justice Department answered that the Supreme Court had approved the same method for narcotics. In nineteen thirty-seven, in Sonzinsky, the Court upheld a tax from that law and said that looking into Congress's, quote, hidden motives, was beyond the courts.",
  "That tax is now undoing the law. In twenty twenty-five, the One Big Beautiful Bill cut it from two hundred dollars to zero for suppressors, short-barreled rifles and short-barreled shotguns. If a law rests on the power to tax, what holds it up when the tax is zero? In August twenty twenty-six, a federal judge in Texas answered: nothing in the taxing power, and nothing in the commerce power either. On October ninth, the ATF said it would no longer require its approval or registration for those guns, anywhere in the country. The machine gun kept its two hundred dollar tax and its registry. Congress could bring the other taxes back. For now, the part of the law that lost its tax has lost its foundation.",
  "Then came the freeze. On April tenth, nineteen eighty-six, Congressman William Hughes offered the machine gun ban with minutes left on the clock. He asked for five more minutes to explain it, and another member objected. Charles Rangel, in the chair, called a voice vote, said the ayes had it, and moved on. The Congressional Record shows no recorded vote on that amendment. The floor video shows the same thing: the ayes have it, said twice, and then the next question. Two of Rangel's other voice calls around it did go to a recorded count, and the count reversed him both times. The House then passed the whole bill, with the ban inside, two hundred ninety-two to one hundred thirty. So we know who voted for the package. Nobody can look up who voted for the ban.",
  "Courts have upheld that ban under Congress's power over interstate commerce. In United States versus Rybar, in nineteen ninety-six, one judge dissented: Samuel Alito, who now sits on this Court. The ban reaches a machine gun that never crosses a state line. One year earlier, in Lopez, the Supreme Court had struck down a federal ban on guns near schools for that kind of overreach. Alito asked, quote: Was United States versus Lopez a constitutional freak? Or did it signify that the Commerce Clause still imposes some meaningful limits on congressional power? He added that states could still regulate machine guns, and that Congress could repair the law by tying it to commerce. In my view, Washington stretched two powers, taxing and commerce, to choke off a right it had no direct power to touch. Next, Justice Barrett probes Bruen's how-and-why test."
];

assert.equal(GUN_MURDERS_2019.rows.reduce((sum, row) => sum + row.value, 0), GUN_MURDERS_2019.total, 'the FBI rows add up');

for (const text of LINES) {
  const line = {id: 'batch31', duration: 60, text};
  const words = normalizedWords(line);
  const tokens = text.match(/\S+/g) ?? [];
  const rule = lineSources.find((entry) => text.startsWith(entry.match));
  assert.ok(rule, `sources exist for: ${text.slice(0, 40)}`);
  for (const {source, cue} of rule.sources) {
    const at = phraseAt(tokens, words, cue);
    assert.ok(Number.isFinite(at), `cue is spoken: ${cue}`);
    assert.ok(sourceById(source), `source exists: ${source}`);
    assert.equal(lineSourceAt(text, tokens, words, at + 1)?.id, source, `${source} opens on its cue`);
  }
  if (!text.startsWith("Here's the bait")) continue;
  const at = (phrase: string) => phraseAt(tokens, words, phrase);
  const html = renderToStaticMarkup(<StageOS interjection={line} ms={at('Before the bill passed') - 20} words={words} />);
  assert.match(html, /data-scene="gun-murders"/, 'the FBI chart opens');
  assert.match(html, /6,368/, 'handgun count is on screen');
  assert.match(html, /10,258/, 'total is on screen');
  assert.doesNotMatch(
    renderToStaticMarkup(<StageOS interjection={line} ms={at('Before the bill passed') + 20} words={words} />),
    /data-scene="gun-murders"/,
    'the FBI chart closes',
  );
}
console.log('batch 31 tests passed');
