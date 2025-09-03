// Composant réutilisable pour les champs de date et heure
const app = getApp();

Component({
    properties: {
        value: {
            type: Object,
            value: {},
            observer: function (newVal, oldVal) {
                console.log('DateField value changed:', newVal);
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
            value: {},
            observer: function (newVal, oldVal) {
                console.log('DateField s object changed:', newVal);
                this.updateDisplayValues();
            }
        }
    },

    data: {
        dateData: {} as any,
        eventDate: '',
        startTime: '',
        endTime: '',
        showCalendar: false,
        calendarType: 'single'
    },

    methods: {
        // Mettre à jour les valeurs affichées
        updateDisplayValues() {
            const data = this.data.dateData;
            const s = this.data.s as EventDef;
            const eventType = s.jr_multidayevent || 'single';
            
            // Mettre à jour le type de calendrier
            this.setData({
                calendarType: eventType
            });
            
            let eventDate = '';
            let startTime = '';
            let endTime = '';

            // Formater la date d'événement selon le type
            if (data.jr_eventday || (s as any).jr_eventday) {
                const dateValue = data.jr_eventday || (s as any).jr_eventday;
                const date = new Date(dateValue.replace ? dateValue.replace(/\-/g, '/') : dateValue);
                
                if (!isNaN(date.getTime())) {
                    if (eventType === 'single') {
                        eventDate = this.formatDate(date);
                    } else if (eventType === 'multiple') {
                        let dates = [this.formatDate(date)];
                        if (data.jr_day2 || (s as any).jr_day2) {
                            const date2 = new Date((data.jr_day2 || (s as any).jr_day2).replace ? (data.jr_day2 || (s as any).jr_day2).replace(/\-/g, '/') : (data.jr_day2 || (s as any).jr_day2));
                            if (!isNaN(date2.getTime())) dates.push(this.formatDate(date2));
                        }
                        if (data.jr_day3 || (s as any).jr_day3) {
                            const date3 = new Date((data.jr_day3 || (s as any).jr_day3).replace ? (data.jr_day3 || (s as any).jr_day3).replace(/\-/g, '/') : (data.jr_day3 || (s as any).jr_day3));
                            if (!isNaN(date3.getTime())) dates.push(this.formatDate(date3));
                        }
                        eventDate = dates.join(', ');
                    } else if (eventType === 'range') {
                        eventDate = this.formatDate(date);
                        if (data.jr_repeatingdays || (s as any).jr_repeatingdays) {
                            const endDate = new Date((data.jr_repeatingdays || (s as any).jr_repeatingdays).replace ? (data.jr_repeatingdays || (s as any).jr_repeatingdays).replace(/\-/g, '/') : (data.jr_repeatingdays || (s as any).jr_repeatingdays));
                            if (!isNaN(endDate.getTime())) {
                                eventDate += ' → ' + this.formatDate(endDate);
                            }
                        }
                    }
                }
            }

            // Heures de début et fin
            startTime = data.jr_timestart || (s as any).jr_timestart || '';
            endTime = data.jr_timeend || (s as any).jr_timeend || '';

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
            var s = that.data.s as any // Utiliser any pour éviter les erreurs de type
            app.loading()
            
            // Déterminer le type de sélection basé sur jr_multidayevent
            const eventType = s.jr_multidayevent || 'single';
            
            if (s.jr_eventday) {
                defaultDate = []
                var d1 = new Date(s.jr_eventday.replace(/\-/g, '/'))

                if (eventType == 'single') {
                    defaultDate = [d1.getTime()]
                } else if (eventType == 'multiple') {
                    // Pour le mode multiple, ne pas sélectionner de date par défaut
                    // sauf si des dates existent déjà
                    if (s.jr_eventday) {
                        defaultDate.push(d1.getTime())
                    }
                    if (s.jr_day2) {
                        var d2 = new Date(s.jr_day2.replace(/\-/g, '/'))
                        defaultDate.push(d2.getTime())
                    }
                    if (s.jr_day3) {
                        var d3 = new Date(s.jr_day3.replace(/\-/g, '/'))
                        defaultDate.push(d3.getTime())
                    }
                } else if (eventType == 'range') {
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
                // Pour le mode multiple, pas de date par défaut
                if (eventType == 'multiple') {
                    defaultDate = []
                } else {
                    var d = new Date()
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
            console.log('onConfirmCalendar called with:', e.detail);
            const selectedDate = e.detail;
            const dateData = { ...this.data.dateData };
            const s = this.data.s as any; // Utiliser any pour éviter les erreurs de type
            const eventType = s.jr_multidayevent || 'single';
            console.log('Event type:', eventType, 'Selected date:', selectedDate);

            function parseDate(d: any) {
                const d1 = new Date(d)
                const r = d1.getFullYear() + "/" + (d1.getMonth() + 1) + "/" + d1.getDate()
                return r
            }

            if (selectedDate) {
                switch (eventType) {
                    case 'single':
                        if (Array.isArray(selectedDate)) {
                            dateData.jr_eventday = parseDate(selectedDate[0]);
                        } else {
                            dateData.jr_eventday = parseDate(selectedDate);
                        }
                        // Nettoyer les autres dates
                        dateData.jr_day2 = '';
                        dateData.jr_day3 = '';
                        dateData.jr_repeatingdays = '';
                        break;
                        
                    case 'multiple':
                        if (Array.isArray(selectedDate)) {
                            if (selectedDate.length > 3) {
                                wx.showModal({
                                    title: 'Erreur',
                                    content: 'Maximum 3 dates autorisées',
                                    showCancel: false
                                });
                                return;
                            }
                            
                            const dates = selectedDate.map(d => parseDate(d)).sort();
                            dateData.jr_eventday = dates[0] || '';
                            dateData.jr_day2 = dates[1] || '';
                            dateData.jr_day3 = dates[2] || '';
                            dateData.jr_repeatingdays = '';
                        }
                        break;
                        
                    case 'range':
                        if (Array.isArray(selectedDate)) {
                            if (selectedDate.length < 2) {
                                wx.showModal({
                                    title: 'Erreur',
                                    content: 'Veuillez sélectionner une date de début et une date de fin',
                                    showCancel: false
                                });
                                return;
                            }
                            
                            const dates = selectedDate.map(d => parseDate(d)).sort();
                            dateData.jr_eventday = dates[0];
                            dateData.jr_repeatingdays = dates[dates.length - 1];
                            dateData.jr_day2 = '';
                            dateData.jr_day3 = '';
                        }
                        break;
                }

                this.setData({
                    dateData: dateData,
                    showCalendar: false
                });

                console.log('Date data updated:', dateData);
                this.updateDisplayValues();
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
            const dateData = this.data.dateData;
            
            // Envoyer toutes les données de date en une seule fois
            const eventData = {
                field: 'dateFields',
                value: {
                    jr_eventday: dateData.jr_eventday || '',
                    jr_timestart: dateData.jr_timestart || '',
                    jr_timeend: dateData.jr_timeend || '',
                    jr_day2: dateData.jr_day2 || '',
                    jr_day3: dateData.jr_day3 || '',
                    jr_repeatingdays: dateData.jr_repeatingdays || ''
                }
            };
            
            console.log('Triggering change event with:', eventData);
            this.triggerEvent('change', eventData);
        }
    },

    ready() {
        console.log('DateField ready, initializing calendar type');
        this.updateDisplayValues();
    }
});