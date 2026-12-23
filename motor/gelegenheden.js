// hier voeg je een gelegenheid of stijl toe. volgorde = de grappen die mee mogen doen (welke er komt hangt af van waar er getikt wordt, zie PLEK in grappen.js), laatste = de grap vlak voor het einde
'use strict';
const BASIS = ['bubbel', 'v_ring', 'v_kei', 'v_boog', 'v_krul', 'bal0', 'bal1', 'bol0', 'lamp0', 'lamp1', 'lamp2', 'lamp3', 'oog0', 'oog1', 'oog2', 'oog3', 'iris0', 'iris1', 'iris2', 'iris3', 'conf0', 'conf1', 'conf2', 'conf3', 'conf4', 'conf5'];
// ding = hoe de kaart heet in het berichtje voor WhatsApp
const GELEGENHEID = {
  kerst: { label: 'Kerst en 2027', ding: 'een kerstkaart', map: 'kerst', naam: 'Hoi', tekst: 'Fijne kerstdagen en een knallend 2027!', cijfers: '2027', stijl: 'nacht', sneeuw: 1, mutsen: 1, bal: ['kbal', 'bal0', 'bol0'],
    vormen: ['boom', 'sneeuwpop', 'wortel', 'rendier', 'muts', 'fles', 'kurk', 'pan', 'pijl', 'kbal', 'bal0', 'bol0', 'vlok', 'vlok1', 'vlok2', 'vlok3', 'sn0', 'sn1', 'sn2', 'plets', 'oliebol'],
    volgorde: ['boom', 'muts', 'sneeuwbal', 'sneeuwpop', 'reus', 'pan', 'rendier', 'schudbol', 'ballen', 'kop', 'fles', 'oliebol', 'wissel', 'trein'], laatste: 'pijl' },
  nieuwjaar: { label: 'Alleen 2027', ding: 'een nieuwjaarskaart', map: 'nieuwjaar', naam: 'Hoi', tekst: 'Een knallend 2027!', cijfers: '2027', stijl: 'bont', sneeuw: 1, mutsen: 0, bal: ['bal0', 'bal1', 'bol0'],
    vormen: ['fles', 'kurk', 'pan', 'pijl', 'bal0', 'bal1', 'bol0', 'vlok', 'vlok1', 'vlok2', 'vlok3', 'sn0', 'sn1', 'sn2', 'plets', 'oliebol'],
    volgorde: ['oliebol', 'pijl', 'sneeuwbal', 'fles', 'reus', 'ballen', 'pan', 'kop', 'pijl', 'schudbol', 'wissel', 'trein'], laatste: 'pijl' },
};
// trein = harde stoten en voorbijrazende lampen, nagloei = alles trekt sporen, rustig = zachte grappen zonder knallen, niet = grappen die niet passen, vorm = een compositie in plaats van grappen (vorm.js)
// effen = begint als een rustig vlak, de inkt gaat pas stromen waar een vinger is geweest. vormen = hoeveel kleurige vormen er in de verte bij komen (0 tot 4). hard = beukt mee met de stamp, stralen = lampen uit de vloer
// inkt = de vier kleuren van het decor, vuur = vuurwerk en mist, diep = het donker in de verte
const STIJL = {
  nacht: { label: 'Nacht, loom', inkt: ['#0c1040', '#2a2a8a', '#8a1f6a', '#e8a04a'], vuur: ['#ff7ac0', '#ffc84a', '#6ad8ff', '#a88aff'], diep: '#04041e', vormen: 4 },
  rood: { label: 'Kerstrood, jazz', inkt: ['#4a0418', '#a8142c', '#0c6a4a', '#ffc860'], vuur: ['#ffd06a', '#ff6a5a', '#8affb0', '#fff0c0'], diep: '#1c0210', effen: 1, vormen: 0 },
  ijs: { label: 'IJs, dub', inkt: ['#0a4a6a', '#2aa0b8', '#6a7ae0', '#d8fff0'], vuur: ['#ffe25a', '#ff7ac8', '#5ae0ff', '#9a8aff'], diep: '#021a34', effen: 1, vormen: 2 },
  bont: { label: 'Bont, house', inkt: ['#5a1a9a', '#f0408a', '#ff9a3a', '#2fd8c0'], vuur: ['#ffe04a', '#5affd8', '#ff8ad0', '#8ab8ff'], diep: '#1c0438', vormen: 4 },
  schranz: { label: 'Trein, schranz', inkt: ['#08060c', '#2e0510', '#d0101e', '#f4f0ff'], vuur: ['#ff3a2a', '#e8ff3a', '#f4f0ff', '#ff7a10'], diep: '#050308', trein: 1, effen: 1, vormen: 0, hard: 1 },
  gabber: { label: 'Gabber, terror', inkt: ['#0a0607', '#3a0c08', '#c20a16', '#e8dcc4'], vuur: ['#ff2a1a', '#e8dcc4', '#ff7a1a', '#c8d0e0'], diep: '#050304', effen: 1, vormen: 0, hard: 1, stralen: 1, niet: ['oliebol'] },
  zweef: { label: 'Nevel, zwevend', inkt: ['#1c2c66', '#6e5cc0', '#46a8a8', '#ffd2bc'], vuur: ['#ffd8a0', '#a8f0e0', '#d0b0ff', '#ffb8d0'], diep: '#0c1438', vormen: 0, nagloei: 1, rustig: 1, niet: ['pan', 'oliebol', 'sneeuwbal', 'fles'] },
  vorm: { label: 'Designer, minimal', inkt: ['#efe8da', '#e63a1e', '#1c3fe0', '#ffb400'], vuur: ['#ff8a6a', '#ffd860', '#8aa8ff', '#ffb4d4'], diep: '#121018', vorm: 1 },
};
