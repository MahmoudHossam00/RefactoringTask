// ============================================================================
//  LEGACY CHECKOUT MODULE
//  This code is running in production and customers are paying through it.
//  TASK: Refactor it. Behavior (including outputs and side effects) must not change.
//  If you think something is a BUG, do NOT silently fix it. Flag it.
// ============================================================================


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

type Item = {
  sku: string;
  name: string;
  price: number;
  qty: number;
  category: string; // "electronics" | "books" | "other"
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


enum type {
    regular=0,
    gold=1,
    platinum=2,
    employee=3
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
  
  private getOriginalTotal(items: Item[]) : number {
    return items.reduce((sum, item) => sum + item.price, 0);
  }


  //I avoided using the switch case here so i wouldnt need to calculate is 5years of service when its not needed 
  private getMembershipDiscountPercentage(customer: Customer,total:number) : number {
      if (customer.type==type.employee)
        return 0.3;
    
    if (customer.type==type.gold)
        return customer.isEligibleForMoreDiscount()? 0.07:0.05;
    if (customer.type==type.platinum)
        return customer.isEligibleForMoreDiscount()? 0.12:0.1;
    if (total>500)
        return 0.02;
    return 0;
  }
  private getCouponDiscountValue(customer:Customer,couponCode:string,total:number)
  {
    if(couponCode == "WELCOME10" && customer.orders.length == 0)
        return 0.1 * total;
    if (couponCode == "BLACKFRIDAY" && new Date().getMonth() == 10)
        return 50;
    this.log.push("Invalid coupon " + couponCode);
        return 0;
  }

  private getTotalShippingPrice(customer:Customer,total:number,items:Item[],express: boolean)
  {
    if(total > 1000 && customer.type != type.regular)
    {
        return 0;
    }
    const initialshippingprice= this.getShippingPrice(customer,express);
    let weight = this.CalculateWeight(items);

    if(weight<10)
        return initialshippingprice

    return initialshippingprice + (weight-10)*5;
  }


  private getShippingPrice(customer:Customer,express: boolean):number{
        let country= customer.getcountry();
        if(country=="EG")
        {
            let shipping = express ? 80 : 40;

            let city= customer.getcity();

            if(city=="Cairo" || city=="Giza")
                return shipping-10;

            return shipping;
        }
        if(country == "SA" || country == "AE")
            return express ? 250:150;

        return express ? 400:300;
       
  }

  private CalculateWeight(items:Item[])
  {
     let weight = 0;
        for (const i of items) {
          if (i.category == "electronics") weight += 2 * i.qty;
          else if (i.category == "books") weight += 0.5 * i.qty;
          else weight += 1 * i.qty;
        }
    return weight;    
  }
  

  
  private HandleTest(customer:Customer,items:Item[],CalculatedTotal:number)
  {
    customer.orders.push({ items: items, total: CalculatedTotal, date: new Date() }); 

          customer.points = customer.points + Math.floor(CalculatedTotal / 10);

          if (customer.type == type.employee) customer.points = 0; // employees don't earn points

          this.sendEmail( //doesnt implement single responsibility we need to seperate mails 
            customer.email,
            "Order confirmed",
            this.EmailBody(customer,CalculatedTotal)
          );
          this.log.push("Order processed for " + customer.email + " total=" + CalculatedTotal);
  }
  
    public sendEmail(to: string, subject: string, body: string): void {
    console.log("EMAIL to=" + to + " subject=" + subject + " body=" + body);
  }

  private EmailBody(customer:Customer,CalculatedTotal:number)
  {
    return "Hi " + customer.name + ", your total is " + CalculatedTotal + " EGP. Shipping to " +
              customer.address.getAddress()
  }


  process(
    customer: Customer | null,
        items: Item[],
    couponCode: string,
    express: boolean,
    giftWrap: boolean,
    isTest: boolean
  ): number {
    if (customer != null) {
      if (items.length > 0) {
        let originaltotal=this.getOriginalTotal(items);

        // discount
        let membershipdiscount=this.getMembershipDiscountPercentage(customer,originaltotal);
       
  
        // coupon
        let coupondiscountvalue=this.getCouponDiscountValue(customer,couponCode,originaltotal)


        let totalafterdiscount = ((1-membershipdiscount)*originaltotal)- coupondiscountvalue
        // shipping
        let shippingPrice = this.getTotalShippingPrice(customer,totalafterdiscount,items,express);

        if (giftWrap) {
          totalafterdiscount = totalafterdiscount + 25;
        }
        let totalWITHSHIPPING = totalafterdiscount + shippingPrice;

        // tax
        let tax = TaxPercentage(customer.getcountry());
        let totalaftertaxes = (1+tax) * totalWITHSHIPPING;

        totalaftertaxes = Math.round(totalWITHSHIPPING * 100) / 100;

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

  printInvoice(customer: Customer, items: Item[], total: number): string {
    let out = "INVOICE\n";
    out += customer.name + "\n";
    out += customer.address.getAddress();
    out += "----------------\n";
    let sub = 0;
    for (const i of items) {
      out += i.name + " x" + i.qty + " = " + i.price * i.qty + "\n";
      sub = sub + i.price * i.qty;
    }
    out += "Subtotal: " + sub + "\n";
    let tax = TaxPercentage(customer.address.country) * 100;
    out += "VAT: " + tax + "%\n";
    out += "TOTAL: " + total + " EGP\n";
    return out;
  }




}
