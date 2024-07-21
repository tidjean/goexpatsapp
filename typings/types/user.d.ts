//declare an interface of type User for typescript
interface User {
    uid: number,
    nickName: string,
    account: string,
    wechatId: string,
    session: string,
    code: string,
    location: LocationDef,
    isAdmin: boolean,
    isOwner?: boolean,
    hasBanner?: boolean,
    userImg: string,
    dontask: boolean,
    isCityManager?: boolean,
    city: string,
}