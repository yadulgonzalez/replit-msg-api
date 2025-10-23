# Configuración de RabbitMQ para Testing Local

Este microservicio requiere RabbitMQ para funcionar. A continuación se describen las opciones para ejecutar RabbitMQ.

## Opción 1: RabbitMQ con Docker (Recomendado)

Si tienes Docker instalado, esta es la forma más rápida:

```bash
# Ejecutar RabbitMQ con interfaz de gestión
docker run -d --name rabbitmq \
  -p 5672:5672 \
  -p 15672:15672 \
  rabbitmq:3-management

# Verificar que está funcionando
docker logs rabbitmq
```

Accede a la interfaz de gestión en: http://localhost:15672
- Usuario: `guest`
- Contraseña: `guest`

## Opción 2: Instalación Local

### En Ubuntu/Debian:
```bash
sudo apt-get update
sudo apt-get install -y rabbitmq-server
sudo systemctl start rabbitmq-server
sudo systemctl enable rabbitmq-server
```

### En macOS (con Homebrew):
```bash
brew install rabbitmq
brew services start rabbitmq
```

### En Windows:
1. Descargar desde: https://www.rabbitmq.com/download.html
2. Instalar y ejecutar como servicio

## Verificar la Conexión

Una vez que RabbitMQ esté ejecutándose, verifica que el microservicio se conecte correctamente:

```bash
npm run start:dev
```

Deberías ver:
```
[Nest] LOG [NestFactory] Starting Nest application...
[Nest] LOG [InstanceLoader] LogsModule dependencies initialized...
Log Microservice is listening for RabbitMQ messages...
```

## Enviar Mensajes de Prueba

Usa el ejemplo proporcionado:

```bash
# Compilar el ejemplo
npx ts-node examples/send-log-example.ts
```

O crea un script personalizado para enviar logs desde tus otros microservicios.

## Solución de Problemas

### Error: Connection refused (ECONNREFUSED)
- Verifica que RabbitMQ está ejecutándose: `docker ps` o `sudo systemctl status rabbitmq-server`
- Verifica que el puerto 5672 está disponible
- Revisa la variable de entorno `RABBITMQ_URL` en tu configuración

### Error: Access refused
- Verifica las credenciales en la URL de conexión
- Por defecto RabbitMQ usa `guest:guest` solo para localhost

### Los mensajes no se procesan
- Verifica que la cola existe en RabbitMQ Management UI
- Revisa los logs del microservicio para errores
- Verifica que el patrón de mensaje coincida: `log.save`

## Variables de Entorno

Puedes personalizar la conexión creando un archivo `.env`:

```env
RABBITMQ_URL=amqp://usuario:contraseña@host:5672
QUEUE_NAME=logs_queue
```

## Monitoreo

Accede a RabbitMQ Management UI para:
- Ver colas y mensajes
- Monitorear tasas de procesamiento
- Revisar conexiones activas
- Inspeccionar mensajes en las colas

URL: http://localhost:15672 (usuario: guest, contraseña: guest)
