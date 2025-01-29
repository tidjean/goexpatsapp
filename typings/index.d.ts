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
     * Flag indicating if the application is in development mode.
     */
    development?: boolean,

    /**
     * Current API data.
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
  }
  userInfoReadyCallback?: WechatMiniprogram.GetUserInfoSuccessCallback
}