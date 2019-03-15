function login(url) {
  var app = getApp();
  wx.login({
    success: function(resL) {
      var code = resL.code;
      wx.getUserInfo({
        success: function(usr) {
          var data = {
            code: code,
            alias: usr.userInfo.nickName,
            img: usr.userInfo.avatarUrl
          };
          //get info from api
          return wx.request({
            url: app.globalData.urlApi + 'api.php?object=user&action=get',
            method: 'POST',
            data: data,
            success: function(res2) {
              var tmp = [];
              if (res2.data.success === true) {
                tmp = Object.assign(res2.data.obj, usr.userInfo);
                tmp.account = 'registered';
                if (tmp.forceEmail) {
                    wx.showModal({
                        title: 'Change your email',
                        content: 'Dear user, for your account safety please update your account with a valid username and email.',
                        showCancel: false,
                        confirmText: 'Ok',
                        success: function(res) {
                            wx.navigateTo({
                                url: '/pages/account/account'
                            })
                        }
                    })
                }
              } else {
                tmp = usr.userInfo;
                tmp.code = res2.data.code;
                tmp.uid = 1;
                tmp.wechatId = 'undefined';
                tmp.account = 'noregistered';
              }

              app.user = tmp;
              if (url != '') {
                wx.redirectTo({
                  url: url,
                })
              }
              return tmp;
            },
            fail: function() {
              app.user = {
                account: 'noregistered',
                uid: 1,
                wechatId: 'undefined',
                nickName: usr.userInfo.nickName
              };
              if (url != '') {
                wx.redirectTo({
                  url: url,
                })
              }
            }
          })
        },
        fail: function() {
          app.user = {
            nickName: 'nouser',
            wechatId: 'undefined',
            account: 'noPermission',
            uid: 1,
          };
          if (url != '') {
            wx.redirectTo({
              url: url,
            })
          }
        }
      });
    },
    fail: function() {
      app.user = {
        wechatId: 'undefined',
        nickName: 'nouser',
        account: 'noPermission',
        uid: 1,
      };
      if (url != '') {
        wx.redirectTo({
          url: url,
        })
      }
    }
  })
}

function getUser(url) {
  var app = getApp();
  var user = app.user;
  if (user == null) {
    login(url);
    return user;
  } else {
    return user;
  }
}

function setUser() {

}

module.exports.getUser = getUser;
module.exports.login = login;