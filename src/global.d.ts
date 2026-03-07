// global.d.ts
import type CKEDITOR from "ckeditor4-react";

declare global {
  interface Window {
    CKEDITOR: typeof CKEDITOR;
    CKEDITOR_BASEPATH: string;
  }
}
declare global {
  var CKEDITOR: any;
}
