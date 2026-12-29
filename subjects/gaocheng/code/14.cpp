// 14　四种写法连续执行时怎么追踪
#include <iostream>
#include <cstring>
#include <cmath>
using namespace std;
int main(){
    int a[]={10,20,30,40,50,60};
    int *p=a;
    cout<<*p++<<" ";
    cout<<(*p)++<<" ";
    cout<<*++p<<" ";
    cout<<++(*p)<<" ";
    cout<<p-a<<" "<<a[1];
    return 0;
}
