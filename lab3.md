# Lab 3 - Lambda Functions

In this lab we will create 4 Lambda functions to handle CRUD operations for our note app.

All functions will use Python 3.12 runtime and connect to our DynamoDB table.

## Lambda Function 1 - Get All Notes

Go to: __Lambda__

Click: __Create function__

Function name: __noteapp-get-notes__

Runtime: __Python 3.12__

Architecture: __x86_64__

Expand: __Change default execution role__

Execution role: __Use an existing role__

Existing role: __noteapp-lambda-role__

Click: __Create function__

### Add Code

Scroll down to __Code source__

Replace the code in __lambda_function.py__ with:

```python
import json
import boto3
from decimal import Decimal

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('noteapp-table')

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj)
        return super(DecimalEncoder, self).default(obj)

def lambda_handler(event, context):
    try:
        response = table.scan()
        items = response['Items']

        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(items, cls=DecimalEncoder)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'error': str(e)})
        }
```

Click: __Deploy__

Wait for the message: __Successfully updated the function noteapp-get-notes__

## Lambda Function 2 - Create Note

Click: __Lambda__ (in the breadcrumb at the top)

Click: __Create function__

Function name: __noteapp-create-note__

Runtime: __Python 3.12__

Architecture: __x86_64__

Expand: __Change default execution role__

Execution role: __Use an existing role__

Existing role: __noteapp-lambda-role__

Click: __Create function__

### Add Code

Scroll down to __Code source__

Replace the code in __lambda_function.py__ with:

```python
import json
import boto3
from datetime import datetime

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('noteapp-table')

def lambda_handler(event, context):
    try:
        body = json.loads(event['body'])
        content = body['content']

        item = {
            'id': str(int(datetime.now().timestamp() * 1000)),
            'content': content
        }

        table.put_item(Item=item)

        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps(item)
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'error': str(e)})
        }
```

Click: __Deploy__

Wait for the success message

## Lambda Function 3 - Update Note

Click: __Lambda__ (in the breadcrumb at the top)

Click: __Create function__

Function name: __noteapp-update-note__

Runtime: __Python 3.12__

Architecture: __x86_64__

Expand: __Change default execution role__

Execution role: __Use an existing role__

Existing role: __noteapp-lambda-role__

Click: __Create function__

### Add Code

Scroll down to __Code source__

Replace the code in __lambda_function.py__ with:

```python
import json
import boto3

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('noteapp-table')

def lambda_handler(event, context):
    try:
        note_id = event['pathParameters']['id']
        body = json.loads(event['body'])
        content = body['content']

        table.update_item(
            Key={'id': note_id},
            UpdateExpression='SET content = :content',
            ExpressionAttributeValues={
                ':content': content
            }
        )

        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'message': 'Note updated'})
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'error': str(e)})
        }
```

Click: __Deploy__

Wait for the success message

## Lambda Function 4 - Delete Note

Click: __Lambda__ (in the breadcrumb at the top)

Click: __Create function__

Function name: __noteapp-delete-note__

Runtime: __Python 3.12__

Architecture: __x86_64__

Expand: __Change default execution role__

Execution role: __Use an existing role__

Existing role: __noteapp-lambda-role__

Click: __Create function__

### Add Code

Scroll down to __Code source__

Replace the code in __lambda_function.py__ with:

```python
import json
import boto3

dynamodb = boto3.resource('dynamodb')
table = dynamodb.Table('noteapp-table')

def lambda_handler(event, context):
    try:
        note_id = event['pathParameters']['id']

        table.delete_item(
            Key={'id': note_id}
        )

        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'message': 'Note deleted'})
        }
    except Exception as e:
        return {
            'statusCode': 500,
            'headers': {
                'Content-Type': 'application/json',
                'Access-Control-Allow-Origin': '*'
            },
            'body': json.dumps({'error': str(e)})
        }
```

Click: __Deploy__

Wait for the success message

## Summary

You have now created 4 Lambda functions:

1. __noteapp-get-notes__ - Retrieves all notes from DynamoDB
2. __noteapp-create-note__ - Creates a new note
3. __noteapp-update-note__ - Updates an existing note
4. __noteapp-delete-note__ - Deletes a note

All functions are configured with the __noteapp-lambda-role__ which has permissions to access DynamoDB and write logs to CloudWatch.

[Go to Lab 4](lab4.md)
