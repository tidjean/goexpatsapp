// Composant réutilisable pour les champs de date et heure
Component({
    properties: {
        eventDate: {
            type: String,
            value: ''
        },
        startTime: {
            type: String,
            value: ''
        },
        endTime: {
            type: String,
            value: ''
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
            value: true
        },
        showCalendar: {
            type: Boolean,
            value: false
        },
        ln: {
            type: Object,
            value: {}
        },
        style: {
            type: String,
            value: ''
        }
    },
    data: {},
    methods: {
        openCalendar() {
            this.setData({ showCalendar: true });
        },
        closeCalendar() {
            this.setData({ showCalendar: false });
        },
        onConfirmCalendar(e) {
            const selectedDate = e.detail;
            this.triggerEvent('datechange', {
                field: 'jr_eventday',
                value: selectedDate,
                originalEvent: e
            });
            this.closeCalendar();
        },
        handleTimeChange(e) {
            const field = e.currentTarget.dataset.field;
            this.triggerEvent('timechange', {
                field: field,
                value: e.detail.value,
                originalEvent: e
            });
        }
    }
});
