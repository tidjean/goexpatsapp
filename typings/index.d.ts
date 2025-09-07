/// <reference types="miniprogram-api-typings" />
/// <reference path="./types/index.d.ts" />
/// <reference path="./types/user.d.ts" />
/// <reference path="./types/event.d.ts" />
/// <reference path="./types/place.d.ts" />
/// <reference path="./types/media.d.ts" />
/// <reference path="./types/review.d.ts" />
/// <reference path="./types/classified.d.ts" />
/// <reference path="./types/article.d.ts" />
/// <reference path="./types/ticket.d.ts" />
/// <reference path="./types/resGoexpats.d.ts" />

/**
 * WeChat mini program global types (fallback)
 */
declare namespace wx {
  interface UserInfo {
    nickName: string;
    avatarUrl: string;
    gender: number;
    city: string;
    province: string;
    country: string;
    language: string;
  }

  interface LaunchOptionsApp {
    path: string;
    query: any;
    scene: number;
    shareTicket?: string;
    referrerInfo?: any;
  }

  interface CustomEvent {
    detail: any;
    currentTarget: any;
    target: any;
  }

  interface LoginSuccessCallbackResult {
    code: string;
    errMsg: string;
  }

  function getSystemInfoSync(): any;
  function login(options: any): void;
  function request(options: any): void;
}

/**
 * Interface representing the application options.
 */
interface IAppOption {
  /**
   * Global data for the application.
   */
  globalData: {
    /**
     * Optional user information.
     */
    userInfo?: User,

    /**
     * Session identifier.
     */
    session: string,

    /**
     * Optional status bar height.
     */
    StatusBar?: number,

    /**
     * Custom data.
     */
    Custom?: any,

    /**
     * Optional custom bar height.
     */
    CustomBar?: number,

    /**
     * Optional window height.
     */
    windowHeight?: number,

    /**
     * Optional window width.
     */
    windowWidth?: number,

    /**
     * Flag indicating if the user should be asked first.
     */
    askUserFirst?: boolean,

    /**
     * Flag indicating if the user should be asked.
     */
    askUser?: boolean,

    /**
     * Flag indicating if the user should be asked for language.
     */
    askLn?: boolean,

    /**
     * Flag indicating if the user has been asked for language.
     */
    askedLn?: boolean,

    /**
     * Flag indicating if user authentication is ready.
     */
    userReady?: boolean,

    /**
     * Queue of API calls waiting for user authentication.
     */
    apiQueue?: Array<any>,

    /**
     * Flag indicating if notifications should be received.
     */
    getNotification?: boolean,

    /**
     * Array of application-specific data.
     */
    appGoexpats?: Array<any>,

    /**
     * Optional API URL.
     */
    urlApi?: string,

    /**
     * Subscription data.
     */
    subscription: { [key: string]: string },

    /**
     * Flag indicating if an image is being chosen.
     */
    isChoosingImage?: boolean,

    /**
     * Development flag.
     */
    development?: boolean,

    /**
     * Current API configuration.
     */
    currentApi: any,

    /**
     * Optional media URL.
     */
    mediasUrl?: string,

    /**
     * Support information.
     */
    support: string,

    /**
     * Application version.
     */
    version?: string,

    /**
     * Optional image path.
     */
    imagePath?: string,

    /**
     * Marketing data.
     */
    marketing?: any,

    /**
     * Application environment.
     */
    env?: string,

    /**
     * API configuration.
     */
    api?: {
      baseUrl: string,
      timeout: number
    }
  },

  /**
   * Custom initialization method.
   */
  initializeApp?(): void,

  /**
   * Setup system information.
   */
  setupSystemInfo?(): void,

  /**
   * Setup authentication.
   */
  setupAuthentication?(): void
}

/**
 * Extended Page interface with custom methods
 */
interface PageOptions<TData = any, TCustom = any> extends WechatMiniprogram.Page.Options<TData, TCustom> {
  initPage?(): void;
  loadData?(): Promise<void>;
  loadCities?(): Promise<void>;
}

/**
 * Override Page function to use custom interface
 */
declare function Page<TData = any, TCustom = any>(options: PageOptions<TData, TCustom>): void;

/**
 * Get the current application instance
 */
declare function getApp(): IAppOption;

/**
 * Wux Calendar component
 */
declare function $wuxCalendar(): {
  open: (options: any) => void;
  close: () => void;
};

/**
 * Echarts component (loaded from external modules)
 */
declare const echarts: any;