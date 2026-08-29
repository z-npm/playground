[**zedit API**](../README.md)

***

# Class: Editor

Defined in: [editor.ts:52](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L52)

Wrapper around a CodeMirror editor instance configured for HTML editing.
Provides methods to get/set content, copy to clipboard, and listen for changes.

## Constructors

### Constructor

> **new Editor**(`target`): `Editor`

Defined in: [editor.ts:68](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L68)

Creates a new Editor instance and mounts it inside the given container.

#### Parameters

##### target

`HTMLElement`

The DOM element where the editor should be attached.

#### Returns

`Editor`

#### Example

```ts
const container = document.getElementById('editor');
const myEditor = new Editor(container);
myEditor.onTextChange = (content) => console.log(content);
```

## Accessors

### onTextChange

#### Set Signature

> **set** **onTextChange**(`callback`): `void`

Defined in: [editor.ts:160](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L160)

Sets a callback that fires whenever the editor content changes.

##### Example

```ts
editor.onTextChange = (newCode) => {
  console.log('Editor content changed:', newCode);
};
```

##### Parameters

###### callback

(`text`) => `void`

Function receiving the new text content as its only argument.

##### Returns

`void`

## Methods

### getText()

> **getText**(): `string`

Defined in: [editor.ts:113](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L113)

Returns the current content of the editor as a string.

#### Returns

`string`

The full text currently in the editor.

***

### setText()

> **setText**(`newText`): `void`

Defined in: [editor.ts:122](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L122)

Replaces the entire editor content with the given string.

#### Parameters

##### newText

`string`

The new text to set in the editor.

#### Returns

`void`

***

### copyToClipboard()

> **copyToClipboard**(): `Promise`\<`void`\>

Defined in: [editor.ts:140](https://github.com/z-npm/playground/blob/340a533c95c5d30ea1442b2fe19b2545db7eda25/src/lib/editor.ts#L140)

Copies the current editor content to the system clipboard.

#### Returns

`Promise`\<`void`\>

A promise that resolves when the copy operation completes.

#### Throws

Will log an error to the console if the copy fails.
