var app = getApp()

function getMaxPercentage(fnExec = function (){}) {
    app.callApi({
        url: 'object=gallery&action=getMaxPercentage',
        success: function (res) {
            if (res.data.success) {
                    app.loading(false)
                    fnExec(res.data.obj.max)
            } else {
                app.loading(false)
                wx.showModal({
                    title: 'Oops...',
                    content: res.data.message,
                    confirmText: 'Ok',
                    showCancel: false
                })
            }
        }
    })
}

function add(a, fnExec = function (){}) {

}

function pay(fnExec = function (){}) {

}

module.exports.getMaxPercentage = getMaxPercentage
module.exports.add = add
module.exports.pay = pay
