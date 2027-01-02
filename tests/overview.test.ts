import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { test } from 'node:test';
import { root } from '../tools/render.ts';

const page = await readFile(join(root, 'index.html'), 'utf8');

const section = (id: string) => page.match(new RegExp(`<section[^>]*id="${id}"[\\s\\S]*?</section>`))?.[0] ?? assert.fail(`no section ${id}`);
const closed = (html: string) => html.replace(/<details[^>]*>\s*(<summary[\s\S]*?<\/summary>)[\s\S]*?<\/details>/g, '$1');
const words = (html: string) => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

const places: [string, string, [string, string][]][] = [
  ['therapies', 'therapien', [
    ['Schmerztherapie', 'Hochtontherapie - eine Weiterentwicklung der Elektro- und Reizstromtherapie'],
    ['Krankengymnastik', 'Verschiedene Behandlungstechniken und Bewegungsformen'],
    ['Manuelle Therapie', 'Spezielle Form der Physiotherapie bei Bewegungseinschränkungen und Blockaden.'],
    ['Manuelle Lymphdrainage', 'Manuelles Abdrainieren der Gewebsflüssigkeiten'],
    ['Migränetherapie', 'Physiotherapeutische Behandlung als Ergänzung zur ärztlichen Migränetherapie.'],
    ['Hausbesuche', 'Sie können nicht zu uns kommen?'],
  ]],
  ['courses', 'kurse', [
    ['Multifunktionelle Bewegungsgymnastik', 'Sie dehnen gezielt alle Muskeln'],
    ['Fit im Alter / Fit fürs Alter', 'Anspruchsvolles Training in der freien Natur'],
  ]],
  ['vouchers', 'gutscheine', [
    ['Anti-Stress-Massage', 'Eine Massage zum Entspannen.'],
    ['Breuß-Massage', 'Sanfte Massage nach Rudolf Breuß'],
    ['Fußreflexzonen', 'Reflexzonentherapie am Fuß.'],
    ['Klassische Massage', 'Die klassische Massage bei verspannten Muskeln.'],
    ['Tibethaija-Massage', 'Besondere Grifftechniken'],
  ]],
  ['promise', 'about', [
    ['Fester Therapeut', 'Sie werden immer vom gleichen Therapeuten betreut.'],
    ['Hausbesuche', 'Auf Wunsch kommen wir zu Ihnen nach Hause oder ins Pflegeheim.'],
    ['Frisches Laken', 'Sie bekommen Ihr eigenes frisches Laken und brauchen kein Handtuch.'],
  ]],
  ['team', 'team', [
    ['Caroline Helter und Team', 'behandeln Sie persönlich und bilden sich stetig fort.'],
  ]],
];

for (const [name, id, items] of places) {
  test(`${name} show a picture and a name, the sentence only after a press`, () => {
    const html = section(id);
    const presses = [...closed(html).matchAll(/<summary[\s\S]*?<\/summary>/g)].map(([summary]) => summary);
    assert.deepEqual(presses.map(words), items.map(([label]) => label));
    for (const summary of presses) assert.equal(summary.match(/<svg/g)?.length, 2, words(summary));
    const all = [...html.matchAll(/<details[\s\S]*?<\/details>/g)].map(([details]) => words(details));
    items.forEach(([label, sentence], index) => {
      assert.ok(!words(closed(html)).includes(sentence), `${label} shows its sentence before a press`);
      assert.ok(all[index].includes(sentence), `${label} lost its sentence`);
    });
  });
}

test('every skill of the team has a picture', () => {
  const list = section('team').match(/<ul[\s\S]*?<\/ul>/)?.[0] ?? assert.fail('no skills');
  const skills = [...list.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map(([, item]) => item);
  assert.equal(skills.length, 11);
  for (const skill of skills) assert.match(skill, /<svg/, words(skill));
});

test('the body map answers only after a press', () => {
  const radios = section('therapien').match(/<input type="radio"[^>]*>/g) ?? [];
  assert.equal(radios.length, 6);
  assert.deepEqual(radios.filter((radio) => /\schecked\b/.test(radio)), []);
});
