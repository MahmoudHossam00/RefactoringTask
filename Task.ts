// ============================================================================
//  LEGACY CHECKOUT MODULE
//  This code is running in production and customers are paying through it.
//  TASK: Refactor it. Behavior (including outputs and side effects) must not change.
//  If you think something is a BUG, do NOT silently fix it. Flag it.
// ============================================================================

import { EmailService, Printer } from "./ExternalServices";
import { OrderExternalActions } from "./OrderExternalActions";
import { OrderPricesCalculator } from "./OrderPricesCalculator";


// long parameter list and obsession with primitive types made me make the fulladdress type, and the customertype enum
// needing the parameters in customer made me use getcountry
// functions are too long so i will seperate them into smaller functions like get address, this will make us get the customer and then pass it again and so on so it will cause data clamps
// for data clamps we will use the introduce parameter object thing which will be orderdetails
// after thinking we won't be needing to send full order details so i will comment it and send only necessary data
// we seperated almost all functions into seperate functions now i want to seperate those functions into seperate classes 


// type orderdetails = {
//     items: Item[],
//     couponCode: string,
//     express: boolean,
//     giftWrap: boolean,
// }

export type Item = {
  sku: string;
  name: string;
  price: number;
  qty: number;
  category: Category; // "electronics" | "books" | "other"
};


class FullAddress {
    constructor(
        public street: string,
        public city: string,
        public country: string,
        public zip: string
    ) {}

    getAddress(): string {
        return `${this.street}, ${this.city}, ${this.zip}, ${this.country}`;
    }
}


export enum type {
    regular=0,
    gold=1,
    platinum=2,
    employee=3
}

export enum Category {
        electronics=0,
        books=1,
        other=2
}


export class Customer {
  public name: string;
  public type: type; // "regular" | "gold" | "platinum" | "employee"
  public email: string;
  public address: FullAddress;
  public joinedYear: number;
  public orders: any[] = [];
  public points: number = 0;

  constructor(
    name: string,
    type: type,
    email: string,
    address: FullAddress,
    joinedYear: number
  ) {
    this.name = name;
    this.type = type;
    this.email = email;
    this.address = address;
    this.joinedYear = joinedYear;
  }

  public  getcountry():string
  {
    return  this.address.country;
  }
  public  getcity():string
  {
    return  this.address.city;
  }
  public getYearsOfService():number
  {
    return new Date().getFullYear() - this.joinedYear;
  }
  public isEligibleForMoreDiscount():boolean
  {
    return this.getYearsOfService()>=5;
  }
}



export function TaxPercentage(country:string):number{
        if (country == "EG") return 0.14;
        if (country == "SA") return 0.15;
        if (country == "AE") return 0.05;
        return 0; // ******************* i think there should be an error here or a percentage but in original code it doesnt exist
}





export class OrderProcessor {
  public log: string[] = [];
  public orderpricescalculator:OrderPricesCalculator;
  public orderexternalactions:OrderExternalActions;

  public constructor(_orderpricescalculator:OrderPricesCalculator,_orderexternalactions:OrderExternalActions)
  {
    this.orderpricescalculator=_orderpricescalculator;
    this.orderexternalactions=_orderexternalactions;

  }

// same here we assumed the data will be passed to the caller of order external actions because i cant inject it right now but we will have the data injected initially
// or thats what is assumed
// we can make a logger too


  private HandleTest(customer:Customer,items:Item[],CalculatedTotal:number)
  {
    customer.orders.push({ items: items, total: CalculatedTotal, date: new Date() }); 

          customer.points = customer.points + Math.floor(CalculatedTotal / 10);

          if (customer.type == type.employee) customer.points = 0; // employees don't earn points

          this.orderexternalactions.sendEmail();
          this.log.push("Order processed for " + customer.email + " total=" + CalculatedTotal);
  }



  process(
    //customer and items can be removed and used from order prices calculator
    customer: Customer | null,
    items: Item[],
    // we REMOVED the previous stuff and used it in orderpricecalculator and used it with dependency injection assuming it will be passed
    // upon creation because we dont ahve the caller, this approach was used in several spots before
    isTest: boolean
  ): number {

    if (customer != null) {
      if (items.length > 0) {

        let totalaftertaxes = this.orderpricescalculator.CalculateTotal();

        if (!isTest) {
          this.HandleTest(customer,items,totalaftertaxes);
        }

        return totalaftertaxes;
      } else {
        this.log.push("No items");
        return -1;
      }
    } else {
      this.log.push("No customer");
      return -2;
    }
  }

}












