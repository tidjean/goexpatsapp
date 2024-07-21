/// <reference path="./types/index.d.ts" />

interface IAppOption {
  globalData: {
    userInfo?: User,
    session: string,
    StatusBar?: number,
    Custom?: any,
    CustomBar?: number,
    windowHeight?: number,
    windowWidth?: number,
    askUserFirst?: boolean,
    askUser?: boolean,
    askLn?: boolean,
    askedLn?: boolean,
    getNotification?: boolean,
    appGoexpats?: Array<any>,
    urlApi?: string,
    subscription: { [key: string]: string },
    isChoosingImage?: boolean,
    development?: boolean,
    currentApi: any,
    mediasUrl?: string,
    support: string,
  }
}