[**zedit API**](../README.md)

***

# Function: prettifyHtml()

> **prettifyHtml**(`html`, `indentSize?`): `string`

Defined in: [editor.ts:29](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L29)

Formats an HTML string with proper indentation and line wrapping.

## Parameters

### html

`string`

The raw HTML string to prettify.

### indentSize?

`number` = `2`

Number of spaces per indentation level (default is 2).

## Returns

`string`

The prettified HTML string, or the original string if an error occurs.

## Example

```ts
const pretty = prettifyHtml('<div><p>text</p></div>', 2);
// returns:
// <div>
//   <p>text</p>
// </div>
```
