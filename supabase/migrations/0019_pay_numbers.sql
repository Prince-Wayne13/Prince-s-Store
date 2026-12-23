-- TNM Mpamba is the store's WhatsApp number. 0990456890 is Airtel Money.
update public.payment_methods set number = '0890794873' where label ~* 'tnm|mpamba';
update public.payment_methods set position = position + 1 where position > 1 and not exists (select 1 from public.payment_methods where label ~* 'airtel');
insert into public.payment_methods (label, number, position)
  select 'Airtel Money', '0990456890', 2 where not exists (select 1 from public.payment_methods where label ~* 'airtel');
