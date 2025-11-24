// Converted from JS to TS
// TODO: Add proper TypeScript types

// componants/classifieds/classifiedListRandom.js
Component({
    /**
     * Component properties
     */
    properties: {
        arts: {
            type: Object,
            observer: 'update',
        },
    },
    /**
     * Component initial data
     */
    data: {

    },

    /**
     * Component methods
     */
    methods: {
        update(arts = this.data.arts) {
            const that = this
            // let arts = that.data.arts
            let list1 = []
            let list2 = []

            let sclasses = [
                "p3",
                "p5",
                "p7"
            ]

            for (let i = 0; i < arts.length; i++) {
                if (typeof arts[i].sclass == 'undefined') {
                    let rdm = Math.floor(Math.random() * 3)
                    arts[i].sclass = sclasses[rdm]
                }
                if (i % 2 == 0) {
                    list1.push(arts[i])
                } else {
                    list2.push(arts[i])
                }
            }
            that.setData({
                arts,
                list1,
                list2
            })
        }
    }
})