<template>
  <section>
        <form v-on:submit.prevent="AddMedicine">
            <div class="form-group">
              <label for="medicine-name">Name: </label>
              <input class="form-control" id="medicine-name" v-model="medicine.name" required/>
            </div>
            <div class="form-group">
              <label for="medicine-bottle-code">Bottle Code: </label>
              <input type="text" class="form-control" id="medicine-bottle-code" v-model="medicine.bottleCode" />
            </div>
            <div class="form-group">
              <label for="medicine-manufacturer">Manufacturer: </label>
              <input type="text" class="form-control" id="medicine-manufacturer" v-model="medicine.manufacturer" />
            </div>
            <div class="form-group">
              <label for="medicine-in-stock">In Stock: </label>
              <input type="text" class="form-control" id="medicine-in-stock" v-model="medicine.isAvailable" />
            </div>
            <button type="submit" class="btn btn-primary" value="Add">Add</button>
            <router-link
              class="btn btn-secondary btn-xs"
              :to="{ name: 'md-list' }"
              >Back</router-link>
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
            .post("https://api.thewebappdev.com/medicines/add",
              self.medicine,
              {
                headers: {
                  'Authorization': `Bearer ${window.localStorage.getItem("token")}`
                },
              }
            ).then(function (response) {
              // handle success
              //console.log(response);
              self.invoices = response.data;
            })
            .catch(function (error) {
              // handle error
              console.log(error);
            })
            .then(function () {
              // always executed
            });
          }
    }
}
</script>

<style>

</style>