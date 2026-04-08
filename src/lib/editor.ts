import { EditorState } from "@codemirror/state"
import { EditorView, keymap } from "@codemirror/view"
import { html } from "@codemirror/lang-html"
import { oneDark } from "@codemirror/theme-one-dark"
import {
  autocompletion,
  acceptCompletion,
  completionStatus,
} from "@codemirror/autocomplete"
import { insertNewline } from "@codemirror/commands"
import { html as beautifyHtml } from "js-beautify"

/**
 * Formats an HTML string with proper indentation and line wrapping.
 *
 * @param html - The raw HTML string to prettify.
 * @param indentSize - Number of spaces per indentation level (default is 2).
 * @returns The prettified HTML string, or the original string if an error occurs.
 *
 * @example
 * ```ts
 * const pretty = prettifyHtml('<div><p>text</p></div>', 2);
 * // returns:
 * // <div>
 * //   <p>text</p>
 * // </div>
 * ```
 */
export function prettifyHtml(html: string, indentSize: number = 2): string {
  if (!html || typeof html !== "string") return ""

  try {
    return beautifyHtml(html, {
      indent_size: indentSize,
      indent_char: " ",
      indent_with_tabs: false,
      preserve_newlines: true,
      max_preserve_newlines: 2,
      wrap_line_length: 120,
      extra_liners: ["head", "body", "/html"],
    })
  } catch (error) {
    console.error("Failed to prettify HTML:", error)
    return html
  }
}

/**
 * Wrapper around a CodeMirror editor instance configured for HTML editing.
 * Provides methods to get/set content, copy to clipboard, and listen for changes.
 */
export class Editor {
  private editor: EditorView
  private onChangeCallback?: (text: string) => void

  /**
   * Creates a new Editor instance and mounts it inside the given container.
   *
   * @param target - The DOM element where the editor should be attached.
   *
   * @example
   * ```ts
   * const container = document.getElementById('editor');
   * const myEditor = new Editor(container);
   * myEditor.onTextChange = (content) => console.log(content);
   * ```
   */
  constructor(target: HTMLElement) {
    const initialState = EditorState.create({
      doc: `<h1>Zero</h1>`,
      extensions: [
        oneDark,
        html(),
        autocompletion(),
        keymap.of([
          {
            key: "Enter",
            run: (view: EditorView): boolean => {
              if (completionStatus(view.state) === "active") {
                return acceptCompletion(view)
              }
              return insertNewline(view)
            },
          },
        ]),
        EditorView.theme({
          "&": {
            height: "200px",
            border: "1px solid #ddd",
            borderRadius: "4px",
            touchAction: "manipulation",
          },
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged && this.onChangeCallback) {
            this.onChangeCallback(update.state.doc.toString())
          }
        }),
      ],
    })

    this.editor = new EditorView({
      state: initialState,
      parent: target,
    })
  }

  /**
   * Returns the current content of the editor as a string.
   *
   * @returns The full text currently in the editor.
   */
  getText(): string {
    return this.editor.state.doc.toString()
  }

  /**
   * Replaces the entire editor content with the given string.
   *
   * @param newText - The new text to set in the editor.
   */
  setText(newText: string): void {
    const { state } = this.editor
    const transaction = state.update({
      changes: {
        from: 0,
        to: state.doc.length,
        insert: newText,
      },
    })
    this.editor.dispatch(transaction)
  }

  /**
   * Copies the current editor content to the system clipboard.
   *
   * @returns A promise that resolves when the copy operation completes.
   * @throws Will log an error to the console if the copy fails.
   */
  async copyToClipboard(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.getText())
    } catch (err) {
      console.error("Failed to copy code: ", err)
    }
  }

  /**
   * Sets a callback that fires whenever the editor content changes.
   *
   * @param callback - Function receiving the new text content as its only argument.
   *
   * @example
   * ```ts
   * editor.onTextChange = (newCode) => {
   *   console.log('Editor content changed:', newCode);
   * };
   * ```
   */
  set onTextChange(callback: (text: string) => void) {
    this.onChangeCallback = callback
  }
}
