import { Injectable } from '@angular/core';
import * as prettier from 'prettier/standalone';
import * as htmlParser from 'prettier/plugins/html';

@Injectable({ providedIn: 'root' })
export class HtmlComposerService {

  compose(html: string, css: string, scopeClass?: string): string {
    const scoped = scopeClass ? this.scopeCSS(css, scopeClass) : css;
    return `<style>${scoped}</style>${html}`;
  }

  composeScoped(html: string, css: string, scopeClass: string): string {
    const scoped = this.scopeCSS(css, scopeClass);
    return `<style>${scoped}</style><div class="${scopeClass}">${html}</div>`;
  }

  collapse(html: string): string {
    return html.replace(/[\r\n\t]+/g, '').replace(/\s{2,}/g, ' ').trim();
  }

  async format(html: string): Promise<string> {
    return await prettier.format(html, {
      parser: 'html',
      plugins: [htmlParser],
      printWidth: 80,
      tabWidth: 2,
    });
  }

  private scopeCSS(css: string, scopeClass: string): string {
    return css.replace(/([^\r\n,{}]+)(,(?=[^}]*{)|\s*{)/g, (match, selector, rest) => {
      const scoped = selector
        .split(',')
        .map((s: string) => `.${scopeClass} ${s.trim()}`)
        .join(', ');
      return `${scoped}${rest}`;
    });
  }
}