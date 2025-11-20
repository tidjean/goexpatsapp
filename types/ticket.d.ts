interface TicketDef {
    id: number,
    type: string,
    image: string,
    event: EventDef,
    quantity_user: number,
    quantity: number,
    related_entry: number,
    uniq: boolean,
    status: number,
    qrcode: string,
    listing: { id: number },
    user?: User,
    left?: number,
    isOwner?: boolean,
    matrices: {
        id: number,
        mid: number,
        title: string,
        conditions: string,
        price?: number,
        status: number,
        expire: string,
        nb?: number,
        canAdd?: boolean,
        left?: number,

    }[],
    listTicket?: {
        user: User,
    }[]
}