<template>
  <section>
        <form v-on:submit.prevent="UpdateMedicine">
            <div class="form-group">
              <label for="login-name">Name: </label>
              <input class="form-control" id="login-name" v-model="medicine.name" required/>
            </div>
            <div class="form-group">
              <label for="login-password">Bottle Code: </label>
              <input type="text" class="form-control" id="login-password" v-model="medicine.bottleCode" />
            </div>
            <div class="form-group">
              <label for="login-password">Manufacturer: </label>
              <input type="text" class="form-control" id="login-password" v-model="medicine.manufacturer" />
            </div>
            <div class="form-group">
              <label for="login-password">In Stock: </label>
              <input type="text" class="form-control" id="login-password" v-model="medicine.isAvailable" />
            </div>
            <button type="submit" class="btn btn-primary">Login</button>
          </form>
    </section>
</template>

<script>
import axios from "axios";
export default {
    data: function() {
        return {
            medicine: {
                id:42,
                name:"",
                bottleCode:"",
                manufacturer:"",
                isAvailable: "",
                usedFor:null,
                otherInfo:null,
                potency:30
            }
        }
    },
    methods: {
        AddMedicine: function(){
          var self = this;
            axios
            .post("https://api.thewebappdev.com/medicines/edit",
            self.medicine,
            {
              headers: {
                'Authorization': `Bearer ${window.localStorage.getItem("token")}`
              },
            }
            )
        }
    }
}
</script>

<style>

</style>