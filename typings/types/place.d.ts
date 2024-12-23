//declare an interface of type User for typescript
interface PlaceDef {
    id: number,
    title: string,
    created_by: number,
    old_events: any,
    old_events3: any,
    owner: number,
    jr_latitude: number,
    jr_longitude: number,
    jr_englishname: string,
    jr_localaddress: string,
    jr_telephone: string,
    jr_localname: string,
    jr_pinyinname: string,
    jr_website: string,
    jr_email: string,
    jr_wechat: string,
    jr_englishaddress: string,
    jr_websiteurl: string,
    medias: MediaDef[],
    readmoreWechat: string,
    state: number,
    votes: VotePlaceDef,
    like: boolean,
    wifi: wifiDef,
    introtext: string,
}

interface wifiDef {
    ssid: string,
    password: string
}
interface VotePlaceDef {
    id: number,
}

interface LocationDef {
    jr_latitude: number,
    jr_longitude: number,
    iconPath?: string,
    errMsg?: string,
    name?: string,
    id?: number,
}