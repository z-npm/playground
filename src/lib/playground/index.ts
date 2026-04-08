import { defineElement, ref, Zui } from "@o.z/zui"
import htmlStr from "./index.html?raw"
import cssStr from "./index.scss?inline"
import { elementToStr, ElementType, FormElementFactory } from "@o.z/utils"
import { Editor, prettifyHtml } from "../editor"

/**
 * A web component that creates an interactive HTML playground.
 *
 * It extracts variables (e.g., `$variable`) from a `<template>` element,
 * generates form controls based on metadata provided in child `<div>` elements,
 * and renders the live updated HTML in a preview area. The generated code is
 * also displayed in a built‑in CodeMirror editor.
 *
 * @example
 * ```html
 * <zui-playground>
 *   <template>
 *     <p>$message</p>
 *   </template>
 *   <div name="$message" data-meta='{"type":"string","value":"Hello world"}'></div>
 * </zui-playground>
 * ```
 *
 * @decorator `@defineElement` – Registers the custom element with the browser.
 * @decorator `@ref` – Creates reactive references to DOM elements.
 */
@defineElement({
  tagName: "zui-playground",
  html: htmlStr,
  css: cssStr,
  shadowDom: false,
})
export class Playground extends Zui(HTMLElement) {
  /** The `<template>` child element that holds the HTML structure with `$variable` placeholders. */
  templateChild?: HTMLTemplateElement

  /** The embedded CodeMirror editor instance for displaying the generated HTML. */
  editor!: Editor

  /** Array of form field schemas extracted from the child `<div>` elements. */
  userFormSchema: ElementType[] = []

  /** Key‑value store for the current values of each template variable. */
  tempsValues: Record<string, any> = {}

  /** Reference to the preview container (`.target`). */
  @ref(".target")
  targetRef!: HTMLDivElement

  /** Reference to the controls container (`.controls`). */
  @ref(".controls")
  controlsRef!: HTMLDivElement

  /** Reference to the code editor container (`.code`). */
  @ref(".code")
  codeRef!: HTMLDivElement

  /**
   * Extracts all unique variable names from a template.
   *
   * @param templateChild - The HTMLTemplateElement to scan for `$variable` patterns.
   * @returns An array of unique variable names (including the leading `$`).
   *
   * @example
   * ```ts
   * const vars = playground.getTemplateVariables(template);
   * // returns ["$title", "$description"]
   * ```
   */
  getTemplateVariables(templateChild: HTMLTemplateElement): string[] {
    if (!templateChild) return []

    const htmlString = elementToStr(templateChild)
    const matches = htmlString.match(/\$[a-zA-Z_]\w*/g)
    return matches ? [...new Set(matches)] : []
  }

  /**
   * Replaces all `$variable` placeholders in a template with their current values.
   *
   * @param templateChild - The template containing the placeholders.
   * @param values - An object mapping variable names (without `$`) to replacement strings.
   * @returns The HTML string with all placeholders replaced.
   */
  replaceTemplateVariables(
    templateChild: HTMLTemplateElement,
    values: Record<string, string>,
  ): string {
    if (!templateChild) return ""

    const htmlString = elementToStr(templateChild)
    const replacedHtml = htmlString.replace(/\$[a-zA-Z_]\w*/g, (match) => {
      const key = match.substring(1)
      return values.hasOwnProperty(key) ? values[key] : match
    })
    return replacedHtml
  }

  /**
   * Creates a new Playground instance and stores the associated `<template>` element.
   */
  constructor() {
    super()
    this.templateChild = this.children.namedItem("template")! as any
  }

  /**
   * Lifecycle callback – called when the element is connected to the DOM.
   *
   * Initialises the code editor, extracts template variables, builds form controls
   * from metadata, sets up event listeners, and triggers the first live preview.
   */
  connected() {
    this.editor = new Editor(this.codeRef)

    const tempVars = this.getTemplateVariables(this.templateChild!)

    for (const tempVar of tempVars) {
      const id = tempVar.substring(1)
      const parseObj = JSON.parse(
        this.children.namedItem(tempVar)?.getAttribute("data-meta") || "null",
      )

      this.userFormSchema.push({
        id,
        label: id,
        ...parseObj,
      })

      this.tempsValues[id] = parseObj?.value
    }

    this.updateTarget()

    this.userFormSchema.forEach((schema) => {
      const element = FormElementFactory.create(schema)

      switch (schema.type) {
        case "choose": {
          const select = element.querySelector<HTMLSelectElement>("select")!
          select.addEventListener("change", (e) => {
            const target = e.target as HTMLSelectElement
            this.tempsValues[schema.id!] = target.value
            this.updateTarget()
          })
          break
        }
        case "string": {
          const input = element.querySelector<HTMLInputElement>("input")!
          input.addEventListener("input", (e) => {
            const target = e.target as HTMLInputElement
            this.tempsValues[schema.id!] = target.value
            this.updateTarget()
          })
          break
        }
        default: {
          break
        }
      }

      this.controlsRef.appendChild(element)
    })
  }

  /**
   * Updates the live preview and the code editor.
   *
   * Replaces all variables in the template with the current values,
   * then writes the result into the preview container and the editor.
   */
  updateTarget() {
    const finalHtml = this.replaceTemplateVariables(
      this.templateChild!,
      this.tempsValues,
    )

    this.editor.setText(prettifyHtml(finalHtml))
    this.targetRef.innerHTML = finalHtml
  }
}
