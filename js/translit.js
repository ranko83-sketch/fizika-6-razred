/* =========================================================
   Serbian Cyrillic <-> Latin Transliteration Helper
   Leaves Latin physics variables/units (m/s, km/h, v, s, t)
   100% untouched because only Cyrillic codepoints are mapped!
   ========================================================= */
(function (global) {
  const MAP = {
    'А': 'A', 'Б': 'B', 'В': 'V', 'Г': 'G', 'Д': 'D', 'Ђ': 'Đ',
    'Е': 'E', 'Ж': 'Ž', 'З': 'Z', 'И': 'I', 'Ј': 'J', 'К': 'K',
    'Л': 'L', 'Љ': 'Lj', 'М': 'M', 'Н': 'N', 'Њ': 'Nj', 'О': 'O',
    'П': 'P', 'Р': 'R', 'С': 'S', 'Т': 'T', 'Ћ': 'Ć', 'У': 'U',
    'Ф': 'F', 'Х': 'H', 'Ц': 'C', 'Ч': 'Č', 'Џ': 'Dž', 'Ш': 'Š',
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'ђ': 'đ',
    'е': 'e', 'ж': 'ž', 'з': 'z', 'и': 'i', 'ј': 'j', 'к': 'k',
    'л': 'l', 'љ': 'lj', 'м': 'm', 'н': 'n', 'њ': 'nj', 'о': 'o',
    'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'ћ': 'ć', 'у': 'u',
    'ф': 'f', 'х': 'h', 'ц': 'c', 'ч': 'č', 'џ': 'dž', 'ш': 'š'
  };

  const UPPER_CYR = /[А-ШЂЈЉЊЋЏ]/;
  let currentScript = localStorage.getItem('nadja_fizika_script') || 'cyr';

  function cyrToLat(str) {
    if (!str || typeof str !== 'string') return str;
    let out = '';
    for (let i = 0; i < str.length; i++) {
      const ch = str[i];
      const mapped = MAP[ch];
      if (!mapped) {
        out += ch;
      } else if (mapped.length === 2 && (ch === 'Љ' || ch === 'Њ' || ch === 'Џ')) {
        const next = str[i + 1] || '';
        const prev = str[i - 1] || '';
        if (UPPER_CYR.test(next) || (UPPER_CYR.test(prev) && !/[а-шђјљњћџ]/.test(next))) {
          out += mapped.toUpperCase();
        } else {
          out += mapped;
        }
      } else {
        out += mapped;
      }
    }
    return out;
  }

  function formatText(str) {
    return currentScript === 'lat' ? cyrToLat(str) : str;
  }

  function applyToNode(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) {
      if (!n.parentElement) continue;
      if (n.parentElement.closest('.no-translit, script, style')) continue;
      nodes.push(n);
    }
    for (const node of nodes) {
      if (node.__origCyr === undefined) {
        node.__origCyr = node.nodeValue;
      }
      node.nodeValue = currentScript === 'lat' ? cyrToLat(node.__origCyr) : node.__origCyr;
    }
  }

  function setScript(mode) {
    currentScript = mode === 'lat' ? 'lat' : 'cyr';
    localStorage.setItem('nadja_fizika_script', currentScript);
    applyToNode(document.body);
    const lbl = document.getElementById('script-label');
    if (lbl) lbl.textContent = currentScript === 'cyr' ? 'Ћир → Lat' : 'Lat → Ћир';
  }

  function toggleScript() {
    setScript(currentScript === 'cyr' ? 'lat' : 'cyr');
  }

  function getScript() {
    return currentScript;
  }

  global.Translit = {
    cyrToLat,
    formatText,
    applyToNode,
    setScript,
    toggleScript,
    getScript
  };
})(window);
