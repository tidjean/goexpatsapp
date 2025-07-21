// Composant réutilisable pour le champ date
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
    showCalendar: {
      type: Boolean,
      value: false
    },
    showEventDate: {
      type: Boolean,
      value: false
    },
    showStartTime: {
      type: Boolean,
      value: false
    },
    showEndTime: {
      type: Boolean,
      value: false
    },
    ln: {
      type: Object,
      value: {}
    }
  },

  data: {},

  methods: {
    openCalendar() {
      this.triggerEvent('datechange', { field: 'jr_eventday' });
    },
    
    handleTimeChange(e) {
      const field = e.currentTarget.dataset.field;
      this.triggerEvent('timechange', { field, value: e.detail.value });
    }
  }
});
