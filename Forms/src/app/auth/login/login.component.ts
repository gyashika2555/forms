// import { afterNextRender, DestroyRef, viewChild, inject } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, FormsModule, NgForm, Validators} from '@angular/forms';
// import { debounceTime, subscribeOn, Subscription } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { Component, DestroyRef, OnInit } from '@angular/core';
import { debounceTime, Observable } from 'rxjs';
import { ValidationErrors } from '@angular/forms';
import { map, delay, of } from 'rxjs';
import { inject } from '@angular/core';

function mustContainQuestionMark (control  :AbstractControl){   // custom validator
   if(control.value.includes('?')){
      return null;
   }
      return { doesntContainQuestionMark :true }
  }
 
  // function emailIsUnique(control  :AbstractControl){      // async validator
  // if(control.value !== 'test@example.com' ){
  //   return of(null);
  // }
  //        return ({ notUnique : true});
  // }

  function emailIsUnique(control: AbstractControl): Observable<ValidationErrors | null> {
  return of(control.value).pipe(
    delay(500), // fake delay to simulate server
    map(email => {
      return email === 'test@example.com' ? { emailTaken: true } : null;
    })
  );
}

  let initialEmailValue ='' ;
   const savedForm=window.localStorage.getItem('saved-login-form');

     if(savedForm){
      const loadedForm = JSON.parse(savedForm);
      initialEmailValue = loadedForm.email;
     }


 @Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
})

export class LoginComponent implements OnInit {
  // Template driven forms

  // private form = viewChild.required<NgForm>('form');
  // private destroRef = inject(DestroyRef);

  // constructor() {
  //   afterNextRender(() => {
  //     const savedForm = window.localStorage.getItem('saved-login-form');

  //     if (savedForm) {
  //       const loadedFormData = JSON.parse(savedForm);
  //       const savedEmail = loadedFormData.email;
  //       setTimeout(() => {
  //         this.form().controls['email'].setValue(savedEmail);
  //       }, 1);
  //     }

  //     const subscription =
  //       this.form().valueChanges?.pipe(
  //         debounceTime(500)).subscribe({
  //           next: (value) =>
  //             window.localStorage.setItem('saved-login-form',
  //               JSON.stringify({ email: value.email })),
  //           //  console.log(value) 
  //         });
  //     this.destroRef.onDestroy(() => subscription?.unsubscribe());
  //   });
  // }

  // onSubmit(formData: NgForm) {
  //   // console.log(form);
  //   if (formData.form.invalid) {
  //     return;
  //   }
  //   const enteredEmail = formData.form.value.email;
  //   const enteredPassword = formData.form.value.password;

  //   console.log(formData.form);
  //   console.log(enteredEmail);
  //   console.log(enteredPassword);

  //   formData.form.reset();
  // }
   
  // Reactive driven forms
    private destroyRef=inject(DestroyRef);

    form =new FormGroup({
      email: new FormControl( initialEmailValue , {
        validators:[Validators.email, Validators.required],
        asyncValidators:[emailIsUnique],
      }),
      password:new FormControl('',{
        validators:[
          Validators.required,
           Validators.minLength(6) , 
           mustContainQuestionMark 
          ],
      }),
    });

     get emailIsInvalid(){
      return (
        this.form.controls.email.touched &&
         this.form.controls.email.dirty && 
          this.form.controls.email.invalid
     );
      }

      get passwordIsInvalid(){
      return (
        this.form.controls.password.touched &&
         this.form.controls.password.dirty && 
          this.form.controls.password.invalid
     
      );
      }

     ngOnInit() {
    //  const savedForm=window.localStorage.getItem('saved-login-form');

    //  if(savedForm){
    //   const loadedForm = JSON.parse(savedForm);
    //   this.form.patchValue({
    //     email: loadedForm.email
    //   });
    //  }


      const subscription =  this.form.valueChanges.pipe(debounceTime(500)).subscribe({
        next : value =>
         window.localStorage.setItem(
          'saved-login-form' ,
          JSON.stringify({email: value.email}))
      });

       this.destroyRef.onDestroy(() => subscription.unsubscribe() );
     }

    onSubmit(){
        console.log(this.form);
         const enteredEmail= this.form.value.email;
         const enteredPassword= this.form.value.password;
         console.log(enteredEmail,enteredPassword);
    }


}
