// Composant réutilisable pour les champs de date et heure
const app = getApp();

Component({
    properties: {
        value: {
            type: Object,
            value: {},
            observer: function (newVal) {
                this.setData({
                    dateData: newVal || {}
                });
                this.updateDisplayValues();
            }
        },
        ln: {
            type: Object,
            value: {}
        },
        showEventDate: {
            type: Boolean,
            value: true
        },
        showStartTime: {
            type: Boolean,
            value: true
        },
        showEndTime: {
            type: Boolean,
            value: false
        },
        style: {
            type: String,
            value: ''
        },
        s: {
            type: Object,
            value: {}
        }
    },

    data: {
        dateData: {} as any,
        eventDate: '',
        startTime: '',
        endTime: '',
        showCalendar: false
    },

    methods: {
        // Mettre à jour les valeurs affichées
        updateDisplayValues() {
            const data = this.data.dateData;
            let eventDate = '';
            let startTime = '';
            let endTime = '';

            // Formater la date d'événement
            if (data.jr_eventdate) {
                const date = new Date(data.jr_eventdate);
                if (!isNaN(date.getTime())) {
                    eventDate = this.formatDate(date);
                }
            }

            // Heures de début et fin
            startTime = data.jr_timestart || '';
            endTime = data.jr_timeend || '';

            this.setData({
                eventDate: eventDate,
                startTime: startTime,
                endTime: endTime
            });
        },

        // Formater une date pour l'affichage
        formatDate(date: Date): string {
            const year = date.getFullYear();
            const month = String(date.getMonth() + 1).padStart(2, '0');
            const day = String(date.getDate()).padStart(2, '0');
            return `${year}-${month}-${day}`;
        },

        // Ouvrir le calendrier
        openCalendar() {
            var that = this
            var defaultDate: Array<number> | number;
            var s = that.data.s as EventDef
            app.loading()
            if (s.jr_eventday) {
                defaultDate = []
                var d1 = new Date(s.jr_eventday.replace(/\-/g, '/'))

                if (s.jr_multidayevent == 'single') {
                    defaultDate = [d1.getTime()]
                } else if (s.jr_multidayevent == 'multiple') {
                    defaultDate.push(d1.getTime())
                    if (s.jr_day2) {
                        var d2 = new Date(s.jr_day2.replace(/\-/g, '/'))
                        defaultDate.push(d2.getTime())
                    }
                    if (s.jr_day3) {
                        var d3 = new Date(s.jr_day3.replace(/\-/g, '/'))
                        defaultDate.push(d3.getTime())
                    }
                } else if (s.jr_multidayevent == 'range') {
                    defaultDate.push(d1.getTime())
                    if (s.jr_repeatingdays) {
                        var d4 = new Date(s.jr_repeatingdays.replace(/\-/g, '/'))
                        defaultDate.push(d4.getTime())
                    } else {
                        var d4 = new Date()
                        defaultDate.push(d4.getTime())
                    }
                }
            } else {
                var d = new Date()
                if (s.jr_multidayevent == 'single') {
                    defaultDate = d.getTime()
                } else {
                    defaultDate = [d.getTime()]
                }
            }
            that.setData({
                showCalendar: true,
                defaultDate
            })
            app.loading(false)
        },

        // Fermer le calendrier
        closeCalendar() {
            this.setData({
                showCalendar: false
            });
        },

        // Confirmer la sélection de date du calendrier
        onConfirmCalendar(e: any) {
            const selectedDate = e.detail;
            const dateData = { ...this.data.dateData };

            if (selectedDate) {
                // Convertir la date sélectionnée en format ISO
                const date = new Date(selectedDate);
                dateData.jr_eventdate = date.toISOString().split('T')[0];

                this.setData({
                    dateData: dateData,
                    eventDate: this.formatDate(date),
                    showCalendar: false
                });

                this.triggerChange();
            }
        },

        // Gérer les changements d'heure
        handleTimeChange(e: any) {
            const field = e.currentTarget.dataset.field;
            const value = e.detail.value;
            const dateData = { ...this.data.dateData };

            dateData[field] = value;

            if (field === 'jr_timestart') {
                this.setData({ startTime: value });
            } else if (field === 'jr_timeend') {
                this.setData({ endTime: value });
            }

            this.setData({ dateData: dateData });
            this.triggerChange();
        },

        // Déclencher l'événement de changement vers le parent
        triggerChange() {
            this.triggerEvent('change', {
                field: 'dateTime',
                value: this.data.dateData
            });
        }
    },

    ready() {
        // Initialiser les valeurs affichées au chargement
        this.updateDisplayValues();
    }
});
