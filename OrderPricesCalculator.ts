import { Customer,Item,type,TaxPercentage, Category} from "./Task";


export class OrderPricesCalculator
{

    customer:Customer;
    items:Item[];
    total:number;
    couponCode:string;
    public log: string[] = [];
    express:boolean;
    giftWrap:boolean;
  constructor(_customer:Customer,_items:Item[],_couponCode:string,_express:boolean,_giftWrap:boolean)
  {
    this.customer=_customer;
    this.items=_items;
    this.total=this.getOriginalTotal();
    this.couponCode=_couponCode;
    this.express=_express;
    this.giftWrap=_giftWrap;
  }
  private getOriginalTotal() : number {
    return this.items.reduce((sum, item) => sum + item.price, 0);
  }


  //I avoided using the switch case here so i wouldnt need to calculate is 5years of service when its not needed 
  private getMembershipDiscountPercentage() : number {
      if (this.customer.type==type.employee)
        return 0.3;
    
    if (this.customer.type==type.gold)
        return this.customer.isEligibleForMoreDiscount()? 0.07:0.05;
    if (this.customer.type==type.platinum)
        return this.customer.isEligibleForMoreDiscount()? 0.12:0.1;
    if (this.total>500)
        return 0.02;
    return 0;
  }
  private getCouponDiscountValue()
  {
    if(this.couponCode == "WELCOME10" && this.customer.orders.length == 0)
        return 0.1 * this.total;
    if (this.couponCode == "BLACKFRIDAY" && new Date().getMonth() == 10)
        return 50;
    this.log.push("Invalid coupon " + this.couponCode);
        return 0;
  }

  private getTotalShippingPrice()
  {
    if(this.total > 1000 && this.customer.type != type.regular)
    {
        return 0;
    }
    const initialshippingprice= this.getShippingPrice();
    let weight = this.CalculateWeight();

    if(weight<10)
        return initialshippingprice

    return initialshippingprice + (weight-10)*5;
  }


  private getShippingPrice():number{
        let country= this.customer.getcountry();
        if(country=="EG")
        {
            let shipping = this.express ? 80 : 40;

            let city= this.customer.getcity();

            if(city=="Cairo" || city=="Giza")
                return shipping-10;

            return shipping;
        }
        if(country == "SA" || country == "AE")
            return this.express ? 250:150;

        return this.express ? 400:300;
       
  }

  private CalculateWeight()
  {
     let weight = 0;
        for (const i of this.items) {
          if (i.category == Category.electronics) weight += 2 * i.qty;
          else if (i.category == Category.books) weight += 0.5 * i.qty;
          else weight += 1 * i.qty;
        }
    return weight;    
  }

  public CalculateTotal()
  {
    let originaltotal=this.getOriginalTotal();

        // discount
        let membershipdiscount=this.getMembershipDiscountPercentage();
       
  
        // coupon
        let coupondiscountvalue=this.getCouponDiscountValue()


        let totalafterdiscount = ((1-membershipdiscount)*originaltotal)- coupondiscountvalue
        // shipping
        let shippingPrice = this.getTotalShippingPrice();

        if (this.giftWrap) {
          totalafterdiscount = totalafterdiscount + 25;
        }
        let totalWITHSHIPPING = totalafterdiscount + shippingPrice;

        // tax
        let tax = TaxPercentage(this.customer.getcountry());
        let totalaftertaxes = (1+tax) * totalWITHSHIPPING;

        totalaftertaxes = Math.round(totalWITHSHIPPING * 100) / 100;
        return totalaftertaxes;
  }
}
