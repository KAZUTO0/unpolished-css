/** Convert the trusted documentation HTML to syntactically valid JSX examples. */
export function htmlToJsx(html) {
  const template = document.createElement('template');
  template.innerHTML = html;
  const names = {
    class: 'className',
    for: 'htmlFor',
    tabindex: 'tabIndex',
    readonly: 'readOnly',
    maxlength: 'maxLength',
    minlength: 'minLength',
    autocomplete: 'autoComplete',
    inputmode: 'inputMode',
    colspan: 'colSpan',
    rowspan: 'rowSpan',
    datetime: 'dateTime',
    contenteditable: 'contentEditable',
    spellcheck: 'spellCheck',
    'stroke-width': 'strokeWidth',
    'fill-rule': 'fillRule',
    'clip-rule': 'clipRule',
    'stroke-linecap': 'strokeLinecap',
    'stroke-linejoin': 'strokeLinejoin',
  };
  const booleans = new Set([
    'disabled',
    'required',
    'multiple',
    'hidden',
    'open',
    'autofocus',
    'readonly',
  ]);
  const voidTags = new Set([
    'input',
    'img',
    'br',
    'hr',
    'area',
    'base',
    'col',
    'embed',
    'link',
    'meta',
    'param',
    'source',
    'track',
    'wbr',
  ]);
  function serialize(node) {
    if (node.nodeType === Node.TEXT_NODE)
      return node.textContent ? '{' + JSON.stringify(node.textContent) + '}' : '';
    if (node.nodeType !== Node.ELEMENT_NODE) return '';
    const tag = node.localName;
    const attributes = [...node.attributes]
      .map(({ name, value }) => {
        if (name === 'selected') return '';
        if (name === 'value' && ['select', 'textarea'].includes(tag)) return '';
        if (name === 'checked') return 'defaultChecked';
        if (name === 'style') {
          const style = Object.fromEntries(
            Array.from(node.style).map((key) => [
              key.startsWith('--')
                ? key
                : key.replace(/-([a-z])/g, (_, char) => char.toUpperCase()),
              node.style.getPropertyValue(key),
            ]),
          );
          return 'style={' + JSON.stringify(style) + '}';
        }
        if (booleans.has(name)) return name === 'autofocus' ? 'autoFocus' : names[name] || name;
        const prop =
          name === 'value' && ['input', 'select'].includes(tag)
            ? 'defaultValue'
            : names[name] || name;
        return prop + '={' + JSON.stringify(value) + '}';
      })
      .filter(Boolean);
    if (tag === 'select') {
      const selected = [...node.querySelectorAll('option[selected]')].map((option) => option.value);
      if (selected.length)
        attributes.push(
          'defaultValue={' + JSON.stringify(node.multiple ? selected : selected.at(-1)) + '}',
        );
    }
    if (tag === 'textarea')
      attributes.push('defaultValue={' + JSON.stringify(node.textContent) + '}');
    const start = '<' + tag + (attributes.length ? ' ' + attributes.join(' ') : '');
    if (voidTags.has(tag)) return start + ' />';
    if (tag === 'textarea') return start + ' />';
    return start + '>' + [...node.childNodes].map(serialize).join('') + '</' + tag + '>';
  }
  return [...template.content.childNodes].map(serialize).join('');
}
