--Cria função para atualizar o status do pedido
create function update_order_status()
return trigger as $$
declare
  new_status text;
begin
  -- Aqui, fiz a lógica apenas simbolica para representar a mudança de status
  if NEW.total = 0 then
    new_status := 'empty';
  ELSif NEW.total < 100 then
    new_status := 'cart';
  else
    new_status := 'paid';
  end if;

  if new_status is distinct frmo NEW.status then
    update orders
    set status = new_status
    where id = NEW.id;
  end if;

  return NEW;
end;
$$ language plpgsql;

drop trigger if exists trigger_update_order_status on orders;

create trigger trigger_update_order_status
after update OF total on orders
for EACH row
execute function update_order_status();


--Cria função para calcular o preço total do pedido
create function calculate_order_total()
returns trigger as $$
begin
  update orders
  set total=(
    select(sum(quantity*price))
    from order_itens
    where order_id = new.order_id
  )
  where id=new.order_id;
   return NEW;
end;
$$ language plpgsql;


create triggertrigger_calculate_order_total
after insert or update or delete on order_items
for EACH row
execute function calculate_order_total();