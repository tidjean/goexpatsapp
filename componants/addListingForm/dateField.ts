// Composant réutilisable pour les champs de date et heure
const app = getApp();

Component({
    properties: {
        value: {
            type: Object,
            value: {},
            observer: function (newVal, oldVal) {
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
            // Handle incoming jr_* date values which may come in several formats
            if (data.jr_eventday || (s as any).jr_eventday) {
                const dateValue = data.jr_eventday || (s as any).jr_eventday;

                function parseIncomingDate(dv: any): Date | null {
                    if (!dv) return null;
                    if (dv instanceof Date) return dv;
                    let str = String(dv);

                    // Normalize ISO strings like 2018-03-10T00:00:00.000007Z
                    // Remove fractional seconds and trailing Z, replace 'T' with space
                    // and replace dashes with slashes for older engines that require it.
                    // e.g. "2018-03-10T00:00:00.000007Z" -> "2018/03/10 00:00:00"
                    str = str.replace(/\.\d+Z$/i, '');
                    str = str.replace(/Z$/i, '');
                    str = str.replace(/T/i, ' ');
                    str = str.replace(/\-/g, '/');

                    const parsed = new Date(str);
                    if (!isNaN(parsed.getTime())) return parsed;

                    // Fallback: try original value as a last resort
                    const parsed2 = new Date(String(dv));
                    if (!isNaN(parsed2.getTime())) return parsed2;
                    return null;
                }

                const date = parseIncomingDate(dateValue);

                if (date !== null && !isNaN(date.getTime())) {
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
            const that = this
            let defaultDate: Array<number> | number;
            let s = that.data.s as any // Utiliser any pour éviter les erreurs de type
            app.loading()

            // Déterminer le type de sélection basé sur jr_multidayevent
            const eventType = s.jr_multidayevent || 'single';

            if (s.jr_eventday) {
                defaultDate = []
                // Use the same parsing strategy as above for incoming jr_eventday
                function parseIncomingDateForCalendar(dv: any) {
                    if (!dv) return null;
                    let str = String(dv);
                    str = str.replace(/\.\d+Z$/i, '');
                    str = str.replace(/Z$/i, '');
                    str = str.replace(/T/i, ' ');
                    str = str.replace(/\-/g, '/');
                    const d = new Date(str);
                    return !isNaN(d.getTime()) ? d : null;
                }

                let d1 = parseIncomingDateForCalendar(s.jr_eventday) || new Date(s.jr_eventday.replace(/\-/g, '/'));

                if (eventType == 'single') {
                    defaultDate = [d1.getTime()]
                } else if (eventType == 'multiple') {
                    // Pour le mode multiple, JAMAIS de date par défaut
                    // L'utilisateur doit faire une nouvelle sélection complète
                    defaultDate = []
                } else if (eventType == 'range') {
                    defaultDate.push(d1.getTime())
                    if (s.jr_repeatingdays) {
                        let d4 = new Date(s.jr_repeatingdays.replace(/\-/g, '/'))
                        defaultDate.push(d4.getTime())
                    } else {
                        let d4 = new Date()
                        defaultDate.push(d4.getTime())
                    }
                }
            } else {
                // Pour le mode multiple, pas de date par défaut
                if (eventType == 'multiple') {
                    defaultDate = []
                } else {
                    let d = new Date()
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
            const s = this.data.s as any; // Utiliser any pour éviter les erreurs de type
            const eventType = s.jr_multidayevent || 'single';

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

            this.triggerEvent('change', eventData);
        }
    },

    ready() {
        this.updateDisplayValues();
    }
});