// 12　交换指针后，原来的数变了吗
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a=3,b=4;
    int *p1=&a,*p2=&b;
    cout<<*p1<<" "<<*p2<<endl;
    int *p=p1;
    p1=p2;
    p2=p;
    cout<<*p1<<" "<<*p2<<endl;
    cout<<a<<" "<<b;
    return 0;
}
