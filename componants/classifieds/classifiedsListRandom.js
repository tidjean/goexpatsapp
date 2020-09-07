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
        update: function (arts = this.data.arts) {
            var that = this
            // var arts = that.data.arts
            var list1 = []
            var list2 = []

            var sclasses = [
                "p3",
                "p5",
                "p7"
            ]

            console.log('arts::', arts, arts.length)
            for (var i = 0; i < arts.length; i++) {
                if (typeof arts[i].sclass == 'undefined') {
                    var rdm = Math.floor(Math.random() * 3);
                    arts[i].sclass = sclasses[rdm]
                }
                console.log(i % 2 == 0)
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
            console.log(that.data)
        }
    }
})