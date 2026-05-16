import { CategoryEnum, SubcategoryEnum } from "../enum/enum.types";

export interface HtmlDocument {
  userID: string;
  info: string;
  title: string;
  highlight: boolean;
  category: string;
  subcategory: string; 
  html: string;
  css: string;
  img: string[];
  video: string[];
  draft: boolean;
}
  
export interface HtmlDocumentExtended extends HtmlDocument {
  DocumentID: string;
  CreatedDate: string;
}

export interface HtmlDocumentsResponse {
  Documents: HtmlDocumentExtended[];
}