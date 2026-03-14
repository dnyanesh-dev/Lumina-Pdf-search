// src/types/pdf.d.ts
// Type augmentation for react-pdf-highlighter v6

declare module "react-pdf-highlighter" {
  import { ReactNode, CSSProperties, Component } from "react";

  export interface LTWH {
    left: number;
    top: number;
    width: number;
    height: number;
    pageNumber?: number;
  }

  export interface Scaled {
    x1: number;
    y1: number;
    x2: number;
    y2: number;
    width: number;
    height: number;
    pageNumber?: number;
  }

  export interface ScaledPosition {
    boundingRect: Scaled;
    rects: Scaled[];
    pageNumber: number;
    usePdfCoordinates?: boolean;
  }

  export interface ViewportPosition {
    boundingRect: LTWH;
    rects: LTWH[];
    pageNumber: number;
  }

  export interface Content {
    text?: string;
    image?: string;
  }

  export interface Comment {
    text: string;
    emoji: string;
  }

  export interface IHighlight {
    id: string;
    position: ScaledPosition;
    content: Content;
    comment: Comment;
  }

  export interface NewHighlight {
    position: ScaledPosition;
    content: Content;
    comment: Comment;
  }

  export interface ViewportHighlight {
    position: ViewportPosition;
    comment: Comment;
    content: Content;
    id: string;
  }

  export interface PdfHighlighterProps {
    highlightTransform: (
      highlight: IHighlight & ViewportHighlight & { color?: string },
      index: number,
      setTip: (highlight: IHighlight, callback: (h: IHighlight) => JSX.Element) => void,
      hideTip: () => void,
      viewportToScaled: (rect: LTWH) => Scaled,
      screenshot: (boundingRect: LTWH) => string,
      isScrolledTo: boolean
    ) => ReactNode;
    highlights: Array<IHighlight & { color?: string }>;
    onScrollChange: () => void;
    scrollRef: (scrollTo: (highlight: IHighlight) => void) => void;
    pdfDocument: { url: string };
    pdfScaleValue?: string;
    onSelectionFinished: (
      position: ScaledPosition,
      content: Content,
      hideTipAndSelection: () => void,
      transformSelection: () => void
    ) => ReactNode;
    enableAreaSelection?: (event: MouseEvent) => boolean;
  }

  export function PdfHighlighter(props: PdfHighlighterProps): JSX.Element;

  export interface HighlightProps {
    position: ViewportPosition;
    onClick?: () => void;
    onMouseOver?: (popupContent: ReactNode) => void;
    onMouseOut?: () => void;
    comment: Comment;
    isScrolledTo: boolean;
    style?: CSSProperties;
  }

  export function Highlight(props: HighlightProps): JSX.Element;

  export interface AreaHighlightProps {
    highlight: IHighlight & ViewportHighlight;
    onChange?: (rect: LTWH) => void;
    isScrolledTo: boolean;
    style?: CSSProperties;
  }

  export function AreaHighlight(props: AreaHighlightProps): JSX.Element;

  export interface PopupProps {
    popupContent: ReactNode;
    onMouseOver: (popupContent: ReactNode) => void;
    onMouseOut: () => void;
    children: ReactNode;
    key?: number | string;
  }

  export function Popup(props: PopupProps): JSX.Element;

  export interface PdfLoaderProps {
    url: string;
    beforeLoad: ReactNode;
    children: (pdfDocument: unknown) => ReactNode;
    errorMessage?: ReactNode;
  }

  export function PdfLoader(props: PdfLoaderProps): JSX.Element;
}
